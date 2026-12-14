const projectionSize = { width: 800, height: 474 };
const projectionCrop = { x: 212, y: 201, width: 306, height: 142 };
let projectionImages;

function getProjectionImages() {
  if (projectionImages) return projectionImages;
  const makeCanvas = (width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  };
  const source = makeCanvas(projectionSize.width, projectionSize.height);
  const ctx = source.getContext('2d');
  const rect = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  const write = (text, x, y, size, color, weight = 500, family = 'system-ui, sans-serif') => {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    const edge = x < 66 ? 139 : x < 560 && y > 140 && y < 400 ? 533 : 788;
    ctx.fillText(text, x, y, edge - x);
  };
  const circle = (x, y, radius, color) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const mono = 'ui-monospace, Menlo, monospace';

  rect(0, 0, 800, 474, '#111b2a');
  rect(0, 0, 800, 51, '#253348');
  rect(0, 51, 800, 2, '#435873');
  for (const [index, color] of ['#e37c7b', '#e0b77b', '#86bf9f'].entries()) {
    circle(23 + index * 19, 25, 5, color);
  }
  write(t("校慶設備展示"), 88, 33, 24, '#deebf9', 650);
  write('16:03', 713, 32, 20, '#b5c6df', 600, mono);

  rect(0, 53, 149, 421, '#172436');
  rect(148, 53, 1, 421, '#374b63');
  write(t("展示主機"), 21, 96, 19, '#8fa8c4', 700);
  rect(10, 114, 127, 39, '#28465a');
  rect(10, 114, 3, 39, '#66c5f5');
  write(t("設備總覽"), 25, 141, 20, '#d2ebff', 700);
  write(t("狀態明細"), 25, 187, 19, '#adc1d8');
  write(t("匯出紀錄"), 25, 232, 19, '#adc1d8');
  write(t("測試環境"), 22, 442, 18, '#8fa8c4');

  write(t("展示台設備監控"), 177, 105, 32, '#edf5ff', 750);
  circle(651, 95, 6, '#8ad9aa');
  write(t("樣本資料"), 666, 102, 19, '#bfd5e7', 600);
  rect(177, 140, 367, 254, '#3b5671');
  rect(179, 142, 363, 250, '#1c3046');
  write(t("裝置連線率"), 199, 190, 39, '#edf5ff', 750);
  rect(201, 199, 315, 1, '#38526a');
  write('92%', 232, 299, 99, '#86d8ff', 800, mono);
  rect(191, 305, 58, 29, '#36536b');
  write('D09', 199, 327, 21, '#c7def3', 700, mono);
  write(t("46 ／ 50 台裝置已連線"), 202, 378, 22, '#bcd7ec', 650);

  for (const [y, title, value, color] of [
    [140, t("等待連線"), t("3 台"), '#f0cd91'],
    [274, t("設備故障"), t("1 台"), '#f2aca2'],
  ]) {
    rect(559, y, 208, 120, '#3b5671');
    rect(561, y + 2, 204, 116, '#1e2c41');
    write(title, 579, y + 38, 23, '#d0deed', 650);
    write(value, 579, y + 89, 40, color, 750);
  }
  rect(177, 416, 590, 1, '#3b5671');
  write(t("校慶展示・設備數據"), 180, 448, 19, '#a9bed5', 600);
  write(t("更新 16:03"), 652, 448, 18, '#a9bed5', 500, mono);

  const { x, y, width, height } = projectionCrop;
  const cropped = makeCanvas(width, height);
  cropped.getContext('2d').drawImage(source, x, y, width, height, 0, 0, width, height);
  projectionImages = { full: source, crop: cropped };
  return projectionImages;
}
