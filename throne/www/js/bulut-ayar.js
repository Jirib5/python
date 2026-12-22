// Google ile giriş ve bulut kaydı için Firebase ayarları (bulut.js).
// Boş kaldıkça Google girişi kapalıdır; oyun yine bu cihazda kaydeder.
// Doldurmak için: console.firebase.google.com → proje oluştur → Authentication → Google'ı aç →
// Firestore Database oluştur → Proje ayarları → Web uygulaması ekle → çıkan firebaseConfig'in alanlarını buraya yaz.
// Authentication → Settings → Authorized domains listesine oyunun yayınlandığı alan adını ekle.
// Firestore kuralları README'de ("Google ile giriş ve bulut kaydı").
export const FIREBASE = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: "",
};
