// 사용자가 고른 사진 파일을 정사각형으로 자르고 줄여서 data URL로 바꿈
// (서버에 파일을 따로 올리지 않고 문자열로 저장 → 책 표지 coverImageUrl과 같은 방식)
// 가운데를 기준으로 정사각형으로 자른 뒤 size×size JPEG로 저장 (보통 30KB 안팎)
export function resizeImage(file, size = 256, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('이미지 파일만 고를 수 있어요.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      canvas
        .getContext('2d')
        .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('사진을 읽지 못했어요. 다른 사진을 골라 주세요.'));
    };
    img.src = url;
  });
}
