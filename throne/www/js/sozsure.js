// Söz balonu ekranda ne kadar dursun (2.0.1): ses çalıyorsa sesle birlikte biter; ses kapalıysa söz okunacak kadar kalır. Milisaniye döner.
export const sozSure = (yazi, sesSn = 0) => Math.min(9000, Math.max(sesSn > 0 ? sesSn * 1000 + 700 : 0, 1500 + String(yazi || "").length * 52, 2600));
