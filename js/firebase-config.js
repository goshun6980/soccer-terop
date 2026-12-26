// Firebase コンソール > プロジェクトの設定 > マイアプリ からコピーして置き換えてください
const firebaseConfig = {
  apiKey: "AIzaSyBJ1N732JoC64E0TDruiIcattilOsymLlk",
  authDomain: "teropper.firebaseapp.com",
  databaseURL: "https://teropper-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "teropper",
  storageBucket: "teropper.firebasestorage.app",
  messagingSenderId: "713883989047",
  appId: "1:713883989047:web:5cf783a774436f049bbbb2"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const telopRef = db.ref("soccerTelop/v1");
