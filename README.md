# Getting Started with Sign In Call

Project git repository (https://github.com/DmytroLypovetskiy/sign-call-app/).

## Project Structure

```
sign-call-app/
├── src/ # React components
│ ├── components/
│ │ ├── HandTracking.jsx # Main hand detection logic
│ │ └── VideoCall.jsx # (optional) future video integration
│ └── utils/
│ ├── drawHandKeypoints.js
│ └── gesturesAndSigns.js
├── data/
│ └── gestures.json # Training data for the AI model
├── public/
│ └── model/ # Trained model files (model.json, weights.bin, labels.json)
├── trainModel.js # Node.js training script
└── package.json
```

## How It Works

The application detects hand landmarks in real time using **MediaPipe Hands** and **TensorFlow.js**.  
It recognizes static gestures (like 👍 and ✌️) with **Fingerpose**, and dynamic motion sequences are processed by a trained **LSTM model** to classify gestures over time.

Workflow:

1. The browser camera captures a video feed.
2. Keypoints from the detected hand (21 points × 3 coordinates) are passed to the AI model.
3. The trained LSTM network predicts which gesture the sequence represents.
4. The result is displayed on screen in real time.

## Run React APP

Installing dependancies

### `npm install`

Start the App:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

## Generate a model using NodeJS

In the project directory, you can run:

### `node trainModel.js`

NodeJS will generate several files in `public/model/`

`model.json` - Contains the model architecture — the definition of all layers (LSTM, Dense, Dropout, etc.) and how they are connected. It also includes references to the weight files and metadata (like optimizer, loss, and metrics).

`weights.bin` - Stores all the learned parameters (weights and biases) of the neural network in a binary format. These are the actual “knowledge” your model gained during training. The size of this file depends on the total number of trainable parameters.

`labels.json` - A simple JSON array containing the class labels (e.g., ["thumbs_up", "victory"]). It maps the model’s numerical output (e.g., 0 or 1) to a human-readable gesture name.
