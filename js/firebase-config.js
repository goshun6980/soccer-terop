// Firebase コンソール > プロジェクトの設定 > マイアプリ からコピーして置き換えてください
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const telopRef = db.ref("soccerTelop/v1");
