// Les totaux de fréquentation sont rangés dans le projet Firebase de « À qui le tour ? »,
// dans une collection à part : stats_quijappelle. Ces identifiants sont publics par nature :
// la protection vient des règles de firestore.rules.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAKHjN1ngvaPLvQB4H2n-l0tyHeu72cgl8",
  authDomain: "a-qui-le-tour-b1632.firebaseapp.com",
  projectId: "a-qui-le-tour-b1632",
  storageBucket: "a-qui-le-tour-b1632.firebasestorage.app",
  messagingSenderId: "1072720960742",
  appId: "1:1072720960742:web:2b6db0fd6951b60d7eaf27"
};
// Les visites ne sont comptées que sur ces adresses
window.SITE_HOTES = ['quijappelle.fr', 'www.quijappelle.fr', 'alexiakeb.github.io'];
