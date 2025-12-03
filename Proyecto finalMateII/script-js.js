/*
==============================================
CONVERSOR DE SISTEMAS DE COORDENADAS - JAVASCRIPT
Autor: Hernandez Morales José Angel
Fecha: Diciembre 2024
Descripción: Lógica de conversiones y visualización 3D
==============================================
*/

// ========================================
// VARIABLES GLOBALES PARA VISUALIZACIÓN 3D
// ========================================

let canvas = document.getElementById('canvas3d');
let ctx = canvas.getContext('2d');

// Ángulos de rotación de la cámara
let angleX = 0.5;  // Rotación en el eje X
let angleY = 0.5;  // Rotación en el eje Y

// Control de arrastre del mouse
let isDragging = false;
let lastX, lastY;

// Punto actual a visualizar
let currentPoint = {x: 3, y: 4, z: 5};

// Configuración de visualización
let showGrid = true;   // Mostrar/ocultar cuadrícula
let showAxes = true;   // Mostrar/ocultar ejes
let scale = 40;        // Escala de visualización (pixeles por unidad)


// ========================================
// CONFIGURACIÓN DEL CANVAS
// ========================================

/**
 * Ajusta el tamaño del canvas al tamaño del contenedor
 * y redibuja la escena 3D
 */
function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    draw3D();
}

// Inicializar canvas
resizeCanvas();

// Ajustar canvas cuando cambia el tamaño de la ventana
window.addEventListener('resize', resizeCanvas);


// ========================================
// CONTROL DE INTERACCIÓN CON EL MOUSE
// ========================================

/**
 * Evento: Mouse presionado
 * Inicia el arrastre para rotar la vista
 */
canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
});

/**
 * Evento: Mouse en movimiento
 * Calcula la rotación basada en el movimiento del mouse
 */
canvas.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        
        // Actualizar ángulos de rotación
        angleY += dx * 0.01;  // Rotación horizontal
        angleX += dy * 0.01;  // Rotación vertical
        
        // Guardar posición actual
        lastX = e.clientX;
        lastY = e.clientY;
        
        // Redibujar escena
        draw3D();
    }
});

/**
 * Evento: Mouse soltado
 * Finaliza el arrastre
 */
canvas.addEventListener('mouseup', () => {
    isDragging = false;
});

/**
 * Evento: Mouse sale del canvas
 * Finaliza el arrastre
 */
canvas.addEventListener('mouseleave', () => {
    isDragging = false;
});


// ========================================
// FUNCIONES DE PROYECCIÓN 3D
// ========================================

/**
 * Proyecta un punto 3D en el espacio a coordenadas 2D en el canvas
 * Aplica rotación y proyección ortográfica
 * 
 * @param {number} x - Coordenada X en el espacio 3D
 * @param {number} y - Coordenada Y en el espacio 3D
 * @param {number} z - Coordenada Z en el espacio 3D
 * @returns {object} Objeto con coordenadas 2D {x, y, z}
 */
function project3D(x, y, z) {
    // PASO 1: Rotación alrededor del eje X
    let x1 = x;
    let y1 = y * Math.cos(angleX) - z * Math.sin(angleX);
    let z1 = y * Math.sin(angleX) + z * Math.cos(angleX);

    // PASO 2: Rotación alrededor del eje Y
    let x2 = x1 * Math.cos(angleY) + z1 * Math.sin(angleY);
    let y2 = y1;
    let z2 = -x1 * Math.sin(angleY) + z1 * Math.cos(angleY);

    // PASO 3: Proyección ortográfica a 2D
    let centerX = canvas.width / 2;
    let centerY = canvas.height / 2;
    
    return {
        x: centerX + x2 * scale,
        y: centerY - y2 * scale,  // Y invertido para que positivo sea hacia arriba
        z: z2  // Mantener Z para ordenamiento de profundidad
    };
}


/**
 * Dibuja una línea 3D entre dos puntos
 * 
 * @param {number} x1, y1, z1 - Punto inicial
 * @param {number} x2, y2, z2 - Punto final
 * @param {string} color - Color de la línea
 * @param {number} width - Grosor de la línea
 */
function drawLine3D(x1, y1, z1, x2, y2, z2, color, width = 2) {
    // Proyectar ambos puntos
    let p1 = project3D(x1, y1, z1);
    let p2 = project3D(x2, y2, z2);
    
    // Dibujar línea en 2D
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
}


/**
 * Dibuja un punto en el espacio 3D
 * 
 * @param {number} x, y, z - Coordenadas del punto
 * @param {string} color - Color del punto
 * @param {number} size - Tamaño del punto
 */
function drawPoint3D(x, y, z, color, size = 8) {
    let p = project3D(x, y, z);
    
    // Dibujar círculo relleno
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
    ctx.fill();
    
    // Borde blanco para resaltar
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
}


/**
 * Dibuja texto en el espacio 3D
 * 
 * @param {number} x, y, z - Posición del texto
 * @param {string} text - Texto a mostrar
 * @param {string} color - Color del texto
 */
function drawText3D(x, y, z, text, color = '#333') {
    let p = project3D(x, y, z);
    ctx.fillStyle = color;
    ctx.font = 'bold 14px Arial';
    ctx.fillText(text, p.x + 10, p.y - 10);
}


/**
 * Dibuja una línea punteada en 3D
 * Se usa para proyecciones y líneas auxiliares
 */
function drawDashedLine3D(x1, y1, z1, x2, y2, z2, color) {
    let p1 = project3D(x1, y1, z1);
    let p2 = project3D(x2, y2, z2);
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);  // Patrón de línea punteada
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.setLineDash([]);  // Restaurar línea sólida
}


/**
 * Dibuja un arco en el plano XY (para mostrar ángulos)
 * 
 * @param {number} centerX, centerY, centerZ - Centro del arco
 * @param {number} radius - Radio del arco
 * @param {number} startAngle, endAngle - Ángulos inicial y final
 * @param {string} color - Color del arco
 */
function drawArc3D(centerX, centerY, centerZ, radius, startAngle, endAngle, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    // Dibujar arco punto por punto
    for (let angle = startAngle; angle <= endAngle; angle += 0.1) {
        let x = centerX + radius * Math.cos(angle);
        let y = centerY + radius * Math.sin(angle);
        let p = project3D(x, y, centerZ);
        
        if (angle === startAngle) {
            ctx.moveTo(p.x, p.y);
        } else {
            ctx.lineTo(p.x, p.y);
        }
    }
    ctx.stroke();
}


// ========================================
// FUNCIÓN PRINCIPAL DE DIBUJO 3D
// ========================================

/**
 * Dibuja toda la escena 3D
 * Incluye: cuadrícula, ejes, punto y sus proyecciones
 */
function draw3D() {
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let maxAxis = 8;  // Límite de los ejes

    // ====== DIBUJAR CUADRÍCULA ======
    if (showGrid) {
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        
        // Líneas paralelas al eje Z
        for (let i = -maxAxis; i <= maxAxis; i++) {
            drawLine3D(i, 0, -maxAxis, i, 0, maxAxis, '#e0e0e0', 1);
        }
        
        // Líneas paralelas al eje X
        for (let i = -maxAxis; i <= maxAxis; i++) {
            drawLine3D(-maxAxis, 0, i, maxAxis, 0, i, '#e0e0e0', 1);
        }
    }

    // ====== DIBUJAR EJES PRINCIPALES ======
    if (showAxes) {
        // Eje X (Rojo)
        drawLine3D(-maxAxis, 0, 0, maxAxis, 0, 0, '#ff4444', 3);
        // Eje Y (Verde)
        drawLine3D(0, -maxAxis, 0, 0, maxAxis, 0, '#44ff44', 3);
        // Eje Z (Azul)
        drawLine3D(0, 0, -maxAxis, 0, 0, maxAxis, '#4444ff', 3);

        // Etiquetas de ejes
        drawText3D(maxAxis, 0, 0, 'X', '#ff4444');
        drawText3D(0, maxAxis, 0, 'Y', '#44ff44');
        drawText3D(0, 0, maxAxis, 'Z', '#4444ff');
    }

    // ====== DIBUJAR PUNTO Y SUS PROYECCIONES ======
    let x = currentPoint.x;
    let y = currentPoint.y;
    let z = currentPoint.z;

    // Proyecciones con líneas punteadas
    drawDashedLine3D(x, y, z, x, y, 0, '#999');  // Proyección al plano XY
    drawDashedLine3D(x, y, 0, x, 0, 0, '#999');  // De XY a eje X
    drawDashedLine3D(x, y, 0, 0, y, 0, '#999');  // De XY a eje Y
    drawDashedLine3D(x, 0, 0, 0, 0, 0, '#999');  // Proyección X
    drawDashedLine3D(0, y, 0, 0, 0, 0, '#999');  // Proyección Y
    drawDashedLine3D(0, 0, z, 0, 0, 0, '#999');  // Proyección Z

    // Radio cilíndrico (ρ) - Distancia en plano XY
    let rho = Math.sqrt(x*x + y*y);
    drawLine3D(0, 0, 0, x, y, 0, '#00cccc', 3);
    drawText3D(x/2, y/2, 0, 'ρ', '#00cccc');

    // Radio esférico (r) - Distancia al origen
    let r = Math.sqrt(x*x + y*y + z*z);
    drawLine3D(0, 0, 0, x, y, z, '#ffaa00', 3);
    drawText3D(x/2, y/2, z/2, 'r', '#ffaa00');

    // Ángulo φ (azimutal) en el plano XY
    if (rho > 0) {
        let phi = Math.atan2(y, x);
        drawArc3D(0, 0, 0, Math.min(rho, 2), 0, phi, '#ff00ff');
    }

    // Punto principal (morado)
    drawPoint3D(x, y, z, '#ff00ff', 10);
    drawText3D(x, y, z, `P(${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)})`, '#ff00ff');

    // Punto proyectado en plano XY (cyan)
    drawPoint3D(x, y, 0, '#00cccc', 6);
}


// ========================================
// FUNCIONES DE CONTROL DE VISUALIZACIÓN
// ========================================

/**
 * Restablece la vista a la posición inicial
 */
function resetView() {
    angleX = 0.5;
    angleY = 0.5;
    draw3D();
}

/**
 * Alterna la visibilidad de la cuadrícula
 */
function toggleGrid() {
    showGrid = !showGrid;
    draw3D();
}

/**
 * Alterna la visibilidad de los ejes
 */
function toggleAxes() {
    showAxes = !showAxes;
    draw3D();
}


// ========================================
// FUNCIONES MATEMÁTICAS AUXILIARES
// ========================================

/**
 * Convierte grados a radianes
 * @param {number} degrees - Ángulo en grados
 * @returns {number} Ángulo en radianes
 */
function toRadians(degrees) {
    return degrees * Math.PI / 180;
}

/**
 * Convierte radianes a grados
 * @param {number} radians - Ángulo en radianes
 * @returns {number} Ángulo en grados
 */
function toDegrees(radians) {
    return radians * 180 / Math.PI;
}

/**
 * Formatea un número a 6 decimales
 * @param {number} num - Número a formatear
 * @returns {number} Número redondeado
 */
function formatNumber(num) {
    return Math.round(num * 1000000) / 1000000;
}


// ========================================
// CONVERSIONES DESDE CARTESIANAS
// ========================================

/**
 * Convierte coordenadas cartesianas a polares (2D)
 * 
 * Fórmulas:
 * - r = √(x² + y²)
 * - θ = arctan(y/x)
 * 
 * @param {number} x - Coordenada X
 * @param {number} y - Coordenada Y
 * @returns {object} {r, theta_rad, theta_deg}
 */
function cartesianToPolar(x, y) {
    const r = Math.sqrt(x*x + y*y);
    let theta = Math.atan2(y, x);  // atan2 maneja correctamente los cuadrantes
    
    return {
        r: formatNumber(r),
        theta_rad: formatNumber(theta),
        theta_deg: formatNumber(toDegrees(theta))
    };
}

/**
 * Convierte coordenadas cartesianas a cilíndricas
 * 
 * Fórmulas:
 * - ρ = √(x² + y²)
 * - φ = arctan(y/x)
 * - z = z
 * 
 * @param {number} x - Coordenada X
 * @param {number} y - Coordenada Y
 * @param {number} z - Coordenada Z
 * @returns {object} {rho, phi_rad, phi_deg, z}
 */
function cartesianToCylindrical(x, y, z) {
    const rho = Math.sqrt(x*x + y*y);
    let phi = Math.atan2(y, x);
    
    return {
        rho: formatNumber(rho),
        phi_rad: formatNumber(phi),
        phi_deg: formatNumber(toDegrees(phi)),
        z: formatNumber(z)
    };
}

/**
 * Convierte coordenadas cartesianas a esféricas
 * 
 * Fórmulas:
 * - r = √(x² + y² + z²)
 * - θ = arccos(z/r)  [ángulo polar]
 * - φ = arctan(y/x)  [ángulo azimutal]
 * 
 * @param {number} x - Coordenada X
 * @param {number} y - Coordenada Y
 * @param {number} z - Coordenada Z
 * @returns {object} {r, theta_rad, theta_deg, phi_rad, phi_deg}
 */
function cartesianToSpherical(x, y, z) {
    const r = Math.sqrt(x*x + y*y + z*z);
    let theta = r !== 0 ? Math.acos(z / r) : 0;  // Evitar división por cero
    let phi = Math.atan2(y, x);
    
    return {
        r: formatNumber(r),
        theta_rad: formatNumber(theta),
        theta_deg: formatNumber(toDegrees(theta)),
        phi_rad: formatNumber(phi),
        phi_deg: formatNumber(toDegrees(phi))
    };
}


// ========================================
// CONVERSIONES DESDE OTROS SISTEMAS
// ========================================

/**
 * Convierte coordenadas polares a cartesianas
 * 
 * Fórmulas:
 * - x = r × cos(θ)
 * - y = r × sin(θ)
 */
function polarToCartesian(r, theta_deg) {
    const theta = toRadians(theta_deg);
    return {
        x: formatNumber(r * Math.cos(theta)),
        y: formatNumber(r * Math.sin(theta))
    };
}

/**
 * Convierte coordenadas cilíndricas a cartesianas
 * 
 * Fórmulas:
 * - x = ρ × cos(φ)
 * - y = ρ × sin(φ)
 * - z = z
 */
function cylindricalToCartesian(rho, phi_deg, z) {
    const phi = toRadians(phi_deg);
    return {
        x: formatNumber(rho * Math.cos(phi)),
        y: formatNumber(rho * Math.sin(phi)),
        z: formatNumber(z)
    };
}

/**
 * Convierte coordenadas esféricas a cartesianas
 * 
 * Fórmulas:
 * - x = r × sin(θ) × cos(φ)
 * - y = r × sin(θ) × sin(φ)
 * - z = r × cos(θ)
 */
function sphericalToCartesian(r, theta_deg, phi_deg) {
    const theta = toRadians(theta_deg);
    const phi = toRadians(phi_deg);
    
    return {
        x: formatNumber(r * Math.sin(theta) * Math.cos(phi)),
        y: formatNumber(r * Math.sin(theta) * Math.sin(phi)),
        z: formatNumber(r * Math.cos(theta))
    };
}


// ========================================
// FUNCIONES DE CONVERSIÓN Y VISUALIZACIÓN
// ========================================

/**
 * Convierte desde coordenadas cartesianas a todos los demás sistemas
 * y actualiza la visualización 3D
 */
function convertFromCartesian() {
    // Obtener valores de los inputs
    const x = parseFloat(document.getElementById('cart-x').value);
    const y = parseFloat(document.getElementById('cart-y').value);
    const z = parseFloat(document.getElementById('cart-z').value);

    // Validar entrada
    if (isNaN(x) || isNaN(y) || isNaN(z)) {
        alert('Por favor ingrese valores válidos para x, y, z');
        return;
    }

    // Actualizar punto actual y redibujar
    currentPoint = {x, y, z};
    draw3D();

    // Realizar todas las conversiones
    const polar = cartesianToPolar(x, y);
    const cylindrical = cartesianToCylindrical(x, y, z);
    const spherical = cartesianToSpherical(x, y, z);

    // Construir HTML con resultados
    let html = '<div class="result-item"><span class="result-label">Polares:</span><br>';
    html += `r = ${polar.r}, θ = ${polar.theta_deg}°</div>`;
    
    html += '<div class="result-item"><span class="result-label">Cilíndricas:</span><br>';
    html += `ρ = ${cylindrical.rho}, φ = ${cylindrical.phi_deg}°, z = ${cylindrical.z}</div>`;
    
    html += '<div class="result-item"><span class="result-label">Esféricas:</span><br>';
    html += `r = ${spherical.r}, θ = ${spherical.theta_deg}°, φ = ${spherical.phi_deg}°</div>`;

    // Mostrar resultados
    document.getElementById('cart-results').innerHTML = html;
}

/**
 * Convierte desde coordenadas polares a cartesianas
 */
function convertFromPolar() {
    const r = parseFloat(document.getElementById('polar-r').value);
    const theta = parseFloat(document.getElementById('polar-theta').value);

    if (isNaN(r) || isNaN(theta)) {
        alert('Por favor ingrese valores válidos para r y θ');
        return;
    }

    const cartesian = polarToCartesian(r, theta);

    let html = '<div class="result-item"><span class="result-label">Cartesianas:</span><br>';
    html += `x = ${cartesian.x}, y = ${cartesian.y}</div>`;

    document.getElementById('polar-results').innerHTML = html;
}

/**
 * Convierte desde coordenadas cilíndricas a todos los demás sistemas
 * y actualiza la visualización 3D
 */
function convertFromCylindrical() {
    const rho = parseFloat(document.getElementById('cyl-rho').value);
    const phi = parseFloat(document.getElementById('cyl-phi').value);
    const z = parseFloat(document.getElementById('cyl-z').value);

    if (isNaN(rho) || isNaN(phi) || isNaN(z)) {
        alert('Por favor ingrese valores válidos para ρ, φ y z');
        return;
    }

    // Convertir a cartesianas
    const cartesian = cylindricalToCartesian(rho, phi, z);
    currentPoint = {x: cartesian.x, y: cartesian.y, z: cartesian.z};
    draw3D();

    // Convertir a otros sistemas
    const spherical = cartesianToSpherical(cartesian.x, cartesian.y, cartesian.z);
    const polar = cartesianToPolar(cartesian.x, cartesian.y);

    let html = '<div class="result-item"><span class="result-label">Cartesianas:</span><br>';
    html += `x = ${cartesian.x}, y = ${cartesian.y}, z = ${cartesian.z}</div>`;
    
    html += '<div class="result-item"><span class="result-label">Polares:</span><br>';
    html += `r = ${polar.r}, θ = ${polar.theta_deg}°</div>`;
    
    html += '<div class="result-item"><span class="result-label">Esféricas:</span><br>';
    html += `r = ${spherical.r}, θ = ${spherical.theta_deg}°, φ = ${spherical.phi_deg}°</div>`;

    document.getElementById('cyl-results').innerHTML = html;
}

/**
 * Convierte desde coordenadas esféricas a todos los demás sistemas
 * y actualiza la visualización 3D
 */
function convertFromSpherical() {
    const r = parseFloat(document.getElementById('sph-r').value);
    const theta = parseFloat(document.getElementById('sph-theta').value);
    const phi = parseFloat(document.getElementById('sph-phi').value);

    if (isNaN(r) || isNaN(theta) || isNaN(phi)) {
        alert('Por favor ingrese valores válidos para r, θ y φ');
        return;
    }

    // Convertir a cartesianas
    const cartesian = sphericalToCartesian(r, theta, phi);
    currentPoint = {x: cartesian.x, y: cartesian.y, z: cartesian.z};
    draw3D();

    // Convertir a otros sistemas
    const cylindrical = cartesianToCylindrical(cartesian.x, cartesian.y, cartesian.z);
    const polar = cartesianToPolar(cartesian.x, cartesian.y);

    let html = '<div class="result-item"><span class="result-label">Cartesianas:</span><br>';
    html += `x = ${cartesian.x}, y = ${cartesian.y}, z = ${cartesian.z}</div>`;
    
    html += '<div class="result-item"><span class="result-label">Polares:</span><br>';
    html += `r = ${polar.r}, θ = ${polar.theta_deg}°</div>`;
    
    html += '<div class="result-item"><span class="result-label">Cilíndricas:</span><br>';
    html += `ρ = ${cylindrical.rho}, φ = ${cylindrical.phi_deg}°, z = ${cylindrical.z}</div>`;

    document.getElementById('sph-results').innerHTML = html;
}

/**
 * Limpia todos los campos y restaura valores por defecto
 */
function clearAll() {
    // Limpiar todos los inputs excepto los cartesianos
    document.querySelectorAll('input').forEach(input => {
        if (input.id !== 'cart-x' && input.id !== 'cart-y' && input.id !== 'cart-z') {
            input.value = '';
        }
    });
    
    // Limpiar todas las áreas de resultados
    document.querySelectorAll('.results').forEach(result => result.innerHTML = '');
    
    // Restaurar punto por defecto
    currentPoint = {x: 3, y: 4, z: 5};
    document.getElementById('cart-x').value = 3;
    document.getElementById('cart-y').value = 4;
    document.getElementById('cart-z').value = 5;
    
    draw3D();
}


// ========================================
// INICIALIZACIÓN
// ========================================

/**
 * Se ejecuta cuando la página termina de cargar
 * Inicializa la visualización con valores por defecto
 */
window.onload = function() {
    convertFromCartesian();
};