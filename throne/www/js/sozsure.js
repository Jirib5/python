// Söz balonu ekranda ne kadar dursun: rahatça okunacak kadar. Milisaniye döner.
export const sozSure = yazi => Math.min(9000, Math.max(1500 + String(yazi || "").length * 52, 2600));
// Sözü söyleyenin ağzı ne kadar oynasın: söz ağızdan çıkacak kadar. Sonra ağız kapanır, yazı ekranda kalır. Milisaniye döner.
export const agizSure = yazi => Math.min(6500, 500 + String(yazi || "").length * 55);
