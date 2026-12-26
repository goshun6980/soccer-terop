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

let telopRef = null;

try {
  if (typeof firebase !== "undefined") {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    const db = firebase.database();
    telopRef = db.ref("soccer_telop/live");
  } else {
    console.error("Firebase SDKが読み込まれていません。");
  }
} catch (err) {
  console.error("Firebase初期化エラー:", err);
}

window.telopRef = telopRef;
