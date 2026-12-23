// Oyunda kimse sesli konuşmaz (2.0, oyuncu isteği): sözler yalnız yazıyla görünür. Sahneler bu üç adı çağırmayı sürdürür;
// konus() her zaman 0 döner, yani "ses yok": yazının ekranda kalma süresini ve ağız hareketini çizimin kendisi belirler.
export const konus = () => 0;
export const konusuyor = () => false;
export const sus = () => {};
