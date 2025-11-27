import { evaluate } from 'mathjs';

export const evaluateMotionFunction = (expression, t) => {
  if (!expression || expression.trim() === '') return 0;
  try {
    const sanitizedExpression = expression
      .replace(/\bsin\b/g, 'sin')
      .replace(/\bcos\b/g, 'cos')
      .replace(/\btan\b/g, 'tan')
      .replace(/\babs\b/g, 'abs')
      .replace(/\bsqrt\b/g, 'sqrt')
      .replace(/\bPI\b/gi, 'pi')
      .replace(/\bE\b/g, 'e');
    
    const result = evaluate(sanitizedExpression, { t, pi: Math.PI, e: Math.E });
    return typeof result === 'number' && !isNaN(result) ? result : 0;
  } catch {
    return 0;
  }
};

export const getAnimationVariants = (element, currentTime = 0) => {
  if (!element.animation?.enabled) {
    return { x: 0, y: 0, opacity: 1, scale: 1 };
  }

  const { type, functionX, functionY, duration } = element.animation;
  const t = currentTime % (duration || 1);

  switch (type) {
    case 'fadeIn':
      return { opacity: [0, 1], transition: { duration } };
    case 'slideIn':
      return { x: [-100, 0], opacity: [0, 1], transition: { duration } };
    case 'slideInRight':
      return { x: [100, 0], opacity: [0, 1], transition: { duration } };
    case 'scaleIn':
      return { scale: [0, 1], opacity: [0, 1], transition: { duration } };
    case 'function':
      return {
        x: evaluateMotionFunction(functionX, t),
        y: evaluateMotionFunction(functionY, t),
      };
    default:
      return { x: 0, y: 0, opacity: 1, scale: 1 };
  }
};

export const convertImageToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const downloadFile = (content, filename, mimeType = 'application/json') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const generateElementHtml = (element) => {
  const style = {
    position: 'absolute',
    left: `${element.x}px`,
    top: `${element.y}px`,
    width: `${element.width}px`,
    height: `${element.height}px`,
    transform: `rotate(${element.rotation}deg)`,
    borderRadius: `${element.borderRadius}px`,
    border: `${element.borderWidth}px solid ${element.borderColor}`,
    backgroundColor: element.type === 'image' ? 'transparent' : element.backgroundColor,
    opacity: element.opacity,
    boxShadow: `${element.shadowOffsetX}px ${element.shadowOffsetY}px ${element.shadowBlur}px ${element.shadowColor}`,
  };

  if (element.type === 'text') {
    style.fontSize = `${element.fontSize}px`;
    style.fontFamily = element.fontFamily;
    style.fontWeight = element.fontWeight;
    style.textAlign = element.textAlign;
    style.color = element.color;
    style.display = 'flex';
    style.alignItems = 'center';
    style.justifyContent = element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start';
    style.padding = '8px';
    style.boxSizing = 'border-box';
    style.overflow = 'hidden';
    style.wordWrap = 'break-word';
  }

  const styleString = Object.entries(style)
    .map(([key, value]) => {
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `${cssKey}: ${value}`;
    })
    .join('; ');

  if (element.type === 'text') {
    return `<div style="${styleString}">${element.content}</div>`;
  } else if (element.type === 'image' && element.imageSrc) {
    return `<img src="${element.imageSrc}" style="${styleString}; object-fit: cover;" alt="" />`;
  } else {
    return `<div style="${styleString}"></div>`;
  }
};

export const generateElementCss = (element) => {
  const lines = [];
  lines.push(`/* Element: ${element.type} */`);
  lines.push(`.element-${element.id} {`);
  lines.push(`  position: absolute;`);
  lines.push(`  left: ${element.x}px;`);
  lines.push(`  top: ${element.y}px;`);
  lines.push(`  width: ${element.width}px;`);
  lines.push(`  height: ${element.height}px;`);
  lines.push(`  transform: rotate(${element.rotation}deg);`);
  lines.push(`  border-radius: ${element.borderRadius}px;`);
  lines.push(`  border: ${element.borderWidth}px solid ${element.borderColor};`);
  lines.push(`  background-color: ${element.backgroundColor};`);
  lines.push(`  opacity: ${element.opacity};`);
  lines.push(`  box-shadow: ${element.shadowOffsetX}px ${element.shadowOffsetY}px ${element.shadowBlur}px ${element.shadowColor};`);
  
  if (element.type === 'text') {
    lines.push(`  font-size: ${element.fontSize}px;`);
    lines.push(`  font-family: ${element.fontFamily};`);
    lines.push(`  font-weight: ${element.fontWeight};`);
    lines.push(`  text-align: ${element.textAlign};`);
    lines.push(`  color: ${element.color};`);
  }
  
  lines.push(`}`);
  
  if (element.customCss) {
    lines.push('');
    lines.push('/* Custom CSS */');
    lines.push(element.customCss);
  }
  
  return lines.join('\n');
};
