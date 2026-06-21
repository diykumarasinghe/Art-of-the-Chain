/* eslint-disable */
const fs = require('fs');
const path = require('path');

const productsDir = path.join(__dirname, 'public', 'products');
const galleryDir = path.join(__dirname, 'public', 'gallery');

const productFiles = fs.readdirSync(productsDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));
const galleryFiles = fs.readdirSync(galleryDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));

let html = `
<!DOCTYPE html>
<html>
<head>
  <title>Image Organizer</title>
  <style>
    body { font-family: sans-serif; background: #f5f5f7; color: #1d1d1f; padding: 20px; }
    h1 { border-bottom: 2px solid #ccc; padding-bottom: 10px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
    .card { background: white; padding: 10px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center; }
    .card img { max-width: 100%; height: 180px; object-fit: cover; border-radius: 4px; }
    .card p { font-size: 11px; word-break: break-all; margin: 8px 0 0 0; font-weight: bold; }
    .card .size { font-size: 10px; color: #666; margin-top: 2px; }
  </style>
</head>
<body>
  <h1>Products Directory (${productFiles.length} images)</h1>
  <div class="grid">
    ${productFiles.map(file => {
      const stats = fs.statSync(path.join(productsDir, file));
      return `
        <div class="card">
          <img src="/products/${encodeURIComponent(file)}" />
          <p>${file}</p>
          <div class="size">${stats.size} bytes</div>
        </div>
      `;
    }).join('')}
  </div>

  <h1>Gallery Directory (${galleryFiles.length} images)</h1>
  <div class="grid">
    ${galleryFiles.map(file => {
      const stats = fs.statSync(path.join(galleryDir, file));
      return `
        <div class="card">
          <img src="/gallery/${encodeURIComponent(file)}" />
          <p>${file}</p>
          <div class="size">${stats.size} bytes</div>
        </div>
      `;
    }).join('')}
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'public', 'list-images.html'), html);
console.log('list-images.html generated successfully.');
