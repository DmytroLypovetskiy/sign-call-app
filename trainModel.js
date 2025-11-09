// trainModel.js
const tf = require("@tensorflow/tfjs-node");
const fs = require("fs");
const path = require("path");

const SEQ_LENGTH = 30;
const NUM_KEYPOINTS = 21 * 3; // 63

const DATA_PATH = path.join(__dirname, "data/gestures.json");
const OUT_DIR = path.join(__dirname, "public", "model");

if (!fs.existsSync(DATA_PATH)) {
  console.error("data/gestures.json not found. Create it first.");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
if (!Array.isArray(raw) || raw.length === 0) {
  console.error("gestures.json must be a non-empty array.");
  process.exit(1);
}

const labels = Array.from(new Set(raw.map((d) => d.label)));
if (labels.length < 2) {
  console.error(
    "Need at least 2 different labels in gestures.json. Found:",
    labels
  );
  process.exit(1);
}
const labelToIndex = Object.fromEntries(labels.map((l, i) => [l, i]));

// validate + build tensors
const xs = [];
const ys = [];

for (const [i, item] of raw.entries()) {
  if (!Array.isArray(item.sequence) || item.sequence.length !== SEQ_LENGTH) {
    throw new Error(
      `Item ${i}: sequence must be array of length ${SEQ_LENGTH}. Got ${item.sequence?.length}`
    );
  }
  const seq = item.sequence.map((frame, fi) => {
    if (!Array.isArray(frame) || frame.length !== NUM_KEYPOINTS) {
      throw new Error(
        `Item ${i}, frame ${fi}: each frame must have ${NUM_KEYPOINTS} numbers. Got ${frame?.length}`
      );
    }
    return frame;
  });
  xs.push(seq);
  ys.push(labelToIndex[item.label]);
}

// Convert to tensors
const xTensor = tf.tensor(xs); // [N,30,63]
const yTensor = tf.oneHot(tf.tensor1d(ys, "int32"), labels.length);

console.log("Data shapes:", xTensor.shape, yTensor.shape);

// Build simple model (LSTM)
const model = tf.sequential();
model.add(
  tf.layers.lstm({
    units: 64,
    inputShape: [SEQ_LENGTH, NUM_KEYPOINTS],
    returnSequences: false,
  })
);
model.add(tf.layers.dropout({ rate: 0.3 }));
model.add(tf.layers.dense({ units: labels.length, activation: "softmax" }));

model.compile({
  optimizer: tf.train.adam(0.001),
  loss: "categoricalCrossentropy",
  metrics: ["accuracy"],
});

(async () => {
  console.log("Start training...");
  await model.fit(xTensor, yTensor, {
    epochs: 20,
    batchSize: Math.min(8, xs.length),
    validationSplit: 0.15,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        console.log(
          `Epoch ${epoch + 1} loss=${logs.loss.toFixed(4)} val_loss=${(
            logs.val_loss || 0
          ).toFixed(4)} acc=${(logs.acc || logs.accuracy || 0).toFixed(4)}`
        );
      },
    },
  });

  // Test the model summary and params
  model.summary();
  const paramCount = model.countParams();
  console.log("\n📊 Params QTY in the model:", paramCount);

  // Create output directory if not exists
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const savePath = `file://${OUT_DIR}`;
  await model.save(savePath);

  fs.writeFileSync(
    path.join(OUT_DIR, "labels.json"),
    JSON.stringify(labels, null, 2)
  );

  // Log size of weights.bin
  const weightsPath = path.join(OUT_DIR, "weights.bin");
  const stats = fs.statSync(weightsPath);
  console.log("💾 Size weights.bin:", (stats.size / 1024).toFixed(2), "KB");

  console.log("✅ Model saved to", OUT_DIR);

  // Dispose tensors
  xTensor.dispose();
  yTensor.dispose();
})();
