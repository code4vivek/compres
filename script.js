// Global variables
let converterImage = null;
let resizerImage = null;
let originalAspectRatio = 1;
let isProcessing = false;
let originalFileSize = 0;
let resizerFile = null;
let pdfFile = null;
let originalPdfSize = 0;

// DOM elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Converter elements
const converterDropZone = document.getElementById('converterDropZone');
const converterInput = document.getElementById('converterInput');
const formatSelect = document.getElementById('formatSelect');
const convertBtn = document.getElementById('convertBtn');
const converterPreview = document.getElementById('converterPreview');
const downloadConvertedBtn = document.getElementById('downloadConvertedBtn');

// Resizer elements
const resizerDropZone = document.getElementById('resizerDropZone');
const resizerInput = document.getElementById('resizerInput');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const maintainAspect = document.getElementById('maintainAspect');
const originalSize = document.getElementById('originalSize');
const originalDimensions = document.getElementById('originalDimensions');
const resizeBtn = document.getElementById('resizeBtn');
const resizerPreview = document.getElementById('resizerPreview');
const downloadResizedBtn = document.getElementById('downloadResizedBtn');

// New file size elements
const currentFileSize = document.getElementById('currentFileSize');
const estimatedSize = document.getElementById('estimatedSize');
const qualitySlider = document.getElementById('qualitySlider');
const qualityValue = document.getElementById('qualityValue');
const resizerFormatSelect = document.getElementById('resizerFormatSelect');

// PDF compressor elements
const pdfDropZone = document.getElementById('pdfDropZone');
const pdfInput = document.getElementById('pdfInput');
const compressBtn = document.getElementById('compressBtn');
const pdfPreview = document.getElementById('pdfPreview');
const downloadCompressedBtn = document.getElementById('downloadCompressedBtn');
const currentPdfSize = document.getElementById('currentPdfSize');
const estimatedPdfSize = document.getElementById('estimatedPdfSize');
const compressionRatio = document.getElementById('compressionRatio');
const compressionSlider = document.getElementById('compressionSlider');
const compressionValue = document.getElementById('compressionValue');
const imageQualitySlider = document.getElementById('imageQualitySlider');
const imageQualityValue = document.getElementById('imageQualityValue');
const compressImages = document.getElementById('compressImages');
const compressFonts = document.getElementById('compressFonts');
const removeMetadata = document.getElementById('removeMetadata');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    setupTabs();
    setupDragAndDrop();
    setupFileInputs();
    setupButtons();
    setupAspectRatioControls();
    addLoadingStates();
    setupMicroInteractions();
    setupFileSizeControls();
    setupPdfCompressor();
});

// Tab functionality
function setupTabs() {
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const targetTab = this.dataset.tab;
            
            // Add ripple effect
            createRipple(this, e);
            
            // Update button states
            tabBtns.forEach(b => {
                b.classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
                b.classList.add('text-gray-600');
            });
            this.classList.remove('text-gray-600');
            this.classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
            
            // Update content visibility with animation
            tabContents.forEach(content => {
                content.classList.remove('active');
            });
            setTimeout(() => {
                document.getElementById(targetTab).classList.add('active');
            }, 100);
        });
    });
}

// Drag and drop functionality
function setupDragAndDrop() {
    // Converter drop zone
    setupDropZone(converterDropZone, converterInput, handleConverterFile);
    
    // Resizer drop zone
    setupDropZone(resizerDropZone, resizerInput, handleResizerFile);
    
    // PDF drop zone
    setupDropZone(pdfDropZone, pdfInput, handlePdfFile);
}

function setupDropZone(dropZone, fileInput, fileHandler) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('dragover');
        });
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('dragover');
        });
    });
    
    dropZone.addEventListener('drop', function(e) {
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                fileHandler(file);
            } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
                if (fileHandler === handlePdfFile) {
                    fileHandler(file);
                }
            }
        }
    });
}

// File input handlers
function setupFileInputs() {
    converterInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            handleConverterFile(e.target.files[0]);
        }
    });
    
    resizerInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            handleResizerFile(e.target.files[0]);
        }
    });
    
    pdfInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            handlePdfFile(e.target.files[0]);
        }
    });
}

// Button handlers
function setupButtons() {
    convertBtn.addEventListener('click', convertImage);
    resizeBtn.addEventListener('click', resizeImage);
    downloadConvertedBtn.addEventListener('click', downloadConverted);
    downloadResizedBtn.addEventListener('click', downloadResized);
    compressBtn.addEventListener('click', compressPdf);
    downloadCompressedBtn.addEventListener('click', downloadCompressed);
}

// Aspect ratio controls
function setupAspectRatioControls() {
    widthInput.addEventListener('input', function() {
        if (maintainAspect.checked && originalAspectRatio && resizerImage) {
            const newWidth = parseInt(this.value);
            if (newWidth && newWidth > 0) {
                heightInput.value = Math.round(newWidth / originalAspectRatio);
            }
        }
    });
    
    heightInput.addEventListener('input', function() {
        if (maintainAspect.checked && originalAspectRatio && resizerImage) {
            const newHeight = parseInt(this.value);
            if (newHeight && newHeight > 0) {
                widthInput.value = Math.round(newHeight * originalAspectRatio);
            }
        }
    });
}

// File handlers
function handleConverterFile(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        converterImage = new Image();
        converterImage.onload = function() {
            displayConverterPreview();
            convertBtn.disabled = false;
        };
        converterImage.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handleResizerFile(file) {
    resizerFile = file;
    originalFileSize = file.size;
    currentFileSize.textContent = formatFileSize(file.size);
    
    const reader = new FileReader();
    reader.onload = function(e) {
        resizerImage = new Image();
        resizerImage.onload = function() {
            displayResizerPreview();
            setupOriginalDimensions();
            resizeBtn.disabled = false;
            updateEstimatedSize();
        };
        resizerImage.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handlePdfFile(file) {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        showError('Please upload a valid PDF file');
        return;
    }
    
    if (file.size > 50 * 1024 * 1024) { // 50MB limit
        showError('PDF file size must be less than 50MB');
        return;
    }
    
    pdfFile = file;
    originalPdfSize = file.size;
    currentPdfSize.textContent = formatFileSize(file.size);
    
    // Display PDF preview
    pdfPreview.innerHTML = `
        <div class="text-center">
            <i class="fas fa-file-pdf text-6xl text-red-400 mb-4"></i>
            <p class="text-gray-700 font-medium">${file.name}</p>
            <p class="text-sm text-gray-500 mt-2">${formatFileSize(file.size)}</p>
        </div>
    `;
    
    compressBtn.disabled = false;
    updateEstimatedPdfSize();
}

// Display functions
function displayConverterPreview() {
    converterPreview.innerHTML = `
        <div class="preview-container">
            <img src="${converterImage.src}" alt="Original image" class="mx-auto">
        </div>
        <div class="mt-4 text-sm text-gray-600 text-center">
            Original: ${converterImage.width} × ${converterImage.height} pixels
        </div>
    `;
}

function displayResizerPreview() {
    resizerPreview.innerHTML = `
        <div class="preview-container">
            <img src="${resizerImage.src}" alt="Original image" class="mx-auto">
        </div>
        <div class="mt-4 text-sm text-gray-600 text-center">
            Original: ${resizerImage.width} × ${resizerImage.height} pixels
        </div>
    `;
}

function setupOriginalDimensions() {
    originalDimensions.textContent = `${resizerImage.width} × ${resizerImage.height} pixels`;
    originalSize.classList.remove('hidden');
    
    originalAspectRatio = resizerImage.width / resizerImage.height;
    widthInput.value = resizerImage.width;
    heightInput.value = resizerImage.height;
}

// Image conversion
function convertImage() {
    if (!converterImage || isProcessing) return;
    
    isProcessing = true;
    showLoadingState(convertBtn, 'Converting...');
    
    setTimeout(() => {
        const format = formatSelect.value;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = converterImage.width;
        canvas.height = converterImage.height;
        
        ctx.drawImage(converterImage, 0, 0);
        
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            displayConvertedResult(url, format);
            hideLoadingState(convertBtn, 'Convert Image');
            showSuccessAnimation(converterPreview);
            isProcessing = false;
        }, `image/${format}`, 0.9);
    }, 800); // Simulate processing time for better UX
}

function displayConvertedResult(url, format) {
    const fileExtension = format === 'jpeg' ? 'jpg' : format;
    
    converterPreview.innerHTML = `
        <div class="preview-container">
            <img src="${url}" alt="Converted image" class="mx-auto">
        </div>
        <div class="mt-4 text-sm text-gray-600 text-center">
            Converted to: ${format.toUpperCase()} (${converterImage.width} × ${converterImage.height} pixels)
        </div>
    `;
    
    downloadConvertedBtn.classList.remove('hidden');
    downloadConvertedBtn.onclick = function() {
        downloadImage(url, `converted-image.${fileExtension}`);
    };
}

// Image resizing
function resizeImage() {
    if (!resizerImage || isProcessing) return;
    
    const newWidth = parseInt(widthInput.value);
    const newHeight = parseInt(heightInput.value);
    
    if (!newWidth || !newHeight || newWidth <= 0 || newHeight <= 0) {
        showError('Please enter valid width and height values');
        return;
    }
    
    isProcessing = true;
    showLoadingState(resizeBtn, 'Resizing...');
    
    setTimeout(() => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        ctx.drawImage(resizerImage, 0, 0, newWidth, newHeight);
        
        const quality = qualitySlider.value / 100;
        const format = resizerFormatSelect.value;
        
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            displayResizedResult(url, newWidth, newHeight, blob.size);
            hideLoadingState(resizeBtn, 'Resize Image');
            showSuccessAnimation(resizerPreview);
            isProcessing = false;
            
            // Show actual file size
            const actualSizeElement = document.getElementById('actualSize');
            if (actualSizeElement) {
                actualSizeElement.textContent = formatFileSize(blob.size);
            }
        }, `image/${format}`, quality);
    }, 800); // Simulate processing time for better UX
}

function displayResizedResult(url, width, height, fileSize = null) {
    const sizeText = fileSize ? ` • ${formatFileSize(fileSize)}` : '';
    
    resizerPreview.innerHTML = `
        <div class="preview-container">
            <img src="${url}" alt="Resized image" class="mx-auto">
        </div>
        <div class="mt-4 text-sm text-gray-600 text-center">
            Resized to: ${width} × ${height} pixels${sizeText}
        </div>
    `;
    
    const fileExtension = resizerFormatSelect.value === 'jpeg' ? 'jpg' : resizerFormatSelect.value;
    
    downloadResizedBtn.classList.remove('hidden');
    downloadResizedBtn.onclick = function() {
        downloadImage(url, `resized-image-${width}x${height}.${fileExtension}`);
    };
}

// Download functions
function downloadImage(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Give the browser time to start the download before revoking.
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadConverted() {
    // This is handled by the onclick event set in displayConvertedResult
}

function downloadResized() {
    // This is handled by the onclick event set in displayResizedResult
}

// New interactive functions
function addLoadingStates() {
    // Add loading spinners and states
}

function setupMicroInteractions() {
    // Add hover effects and micro-interactions
    document.querySelectorAll('button, .drop-zone').forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        element.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

function createRipple(button, event) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function showLoadingState(button, text) {
    button.disabled = true;
    if (!button.dataset.originalHtml) {
        button.dataset.originalHtml = button.innerHTML;
    }
    button.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i>${text}`;
}

function hideLoadingState(button, text) {
    button.disabled = false;
    if (button.dataset.originalHtml) {
        button.innerHTML = button.dataset.originalHtml;
        delete button.dataset.originalHtml;
        return;
    }
    button.innerHTML = text;
}

function showSuccessAnimation(element) {
    element.classList.add('success-message');
    element.style.border = '2px solid #10b981';
    element.style.backgroundColor = '#ecfdf5';
    
    setTimeout(() => {
        element.classList.remove('success-message');
        element.style.border = '';
        element.style.backgroundColor = '';
    }, 2000);
}

function showError(message) {
    // Create a toast notification instead of alert
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 success-message';
    toast.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function showSuccess(message) {
    // Create a success toast notification
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 success-message';
    toast.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// File size control functions
function setupFileSizeControls() {
    // Quality slider event
    qualitySlider.addEventListener('input', function() {
        qualityValue.textContent = this.value + '%';
        updateSliderBackground(this);
        updateEstimatedSize();
    });
    
    // Format change event
    resizerFormatSelect.addEventListener('change', updateEstimatedSize);
    
    // Dimension change events
    widthInput.addEventListener('input', updateEstimatedSize);
    heightInput.addEventListener('input', updateEstimatedSize);
    
    // Initialize slider background
    updateSliderBackground(qualitySlider);
}

function updateSliderBackground(slider) {
    const value = (slider.value - slider.min) / (slider.max - slider.min) * 100;
    slider.style.background = `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${value}%, #e5e7eb ${value}%, #e5e7eb 100%)`;
}

function updateEstimatedSize() {
    if (!resizerImage || !originalFileSize) return;
    
    const newWidth = parseInt(widthInput.value) || resizerImage.width;
    const newHeight = parseInt(heightInput.value) || resizerImage.height;
    const quality = qualitySlider.value / 100;
    const format = resizerFormatSelect.value;
    
    // Calculate size ratio based on dimensions
    const originalPixels = resizerImage.width * resizerImage.height;
    const newPixels = newWidth * newHeight;
    const dimensionRatio = newPixels / originalPixels;
    
    // Estimate size based on quality and format
    let qualityFactor = quality;
    
    // Different formats have different compression characteristics
    if (format === 'png') {
        qualityFactor = 0.8; // PNG is lossless but can be larger
    } else if (format === 'webp') {
        qualityFactor = quality * 0.7; // WebP is more efficient
    }
    
    const estimatedBytes = originalFileSize * dimensionRatio * qualityFactor;
    estimatedSize.textContent = '~' + formatFileSize(estimatedBytes);
    
    // Update color based on size change
    if (estimatedBytes < originalFileSize * 0.8) {
        estimatedSize.className = 'font-medium text-green-600';
    } else if (estimatedBytes > originalFileSize * 1.2) {
        estimatedSize.className = 'font-medium text-red-600';
    } else {
        estimatedSize.className = 'font-medium text-blue-600';
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// PDF Compressor functions
function setupPdfCompressor() {
    // Compression level slider
    compressionSlider.addEventListener('input', function() {
        const levels = ['Low', 'Medium', 'High'];
        compressionValue.textContent = levels[this.value - 1];
        updateSliderBackground(this);
        updateEstimatedPdfSize();
    });
    
    // Image quality slider
    imageQualitySlider.addEventListener('input', function() {
        imageQualityValue.textContent = this.value + '%';
        updateSliderBackground(this);
        updateEstimatedPdfSize();
    });
    
    // Checkboxes
    compressImages.addEventListener('change', updateEstimatedPdfSize);
    compressFonts.addEventListener('change', updateEstimatedPdfSize);
    removeMetadata.addEventListener('change', updateEstimatedPdfSize);
    
    // Initialize slider backgrounds
    updateSliderBackground(compressionSlider);
    updateSliderBackground(imageQualitySlider);
}

function updateEstimatedPdfSize() {
    if (!originalPdfSize) return;
    
    const compressionLevel = parseInt(compressionSlider.value);
    const imageQuality = parseInt(imageQualitySlider.value) / 100;
    
    // Calculate compression factors
    let compressionFactor = 1;
    
    // Base compression by level
    switch (compressionLevel) {
        case 1: // Low
            compressionFactor = 0.8;
            break;
        case 2: // Medium
            compressionFactor = 0.6;
            break;
        case 3: // High
            compressionFactor = 0.4;
            break;
    }
    
    // Apply image quality factor
    if (compressImages.checked) {
        compressionFactor *= (0.5 + (imageQuality * 0.5));
    }
    
    // Apply font compression
    if (compressFonts.checked) {
        compressionFactor *= 0.9;
    }
    
    // Apply metadata removal
    if (removeMetadata.checked) {
        compressionFactor *= 0.95;
    }
    
    const estimatedSize = originalPdfSize * compressionFactor;
    estimatedPdfSize.textContent = '~' + formatFileSize(estimatedSize);
    
    // Calculate compression ratio
    const ratio = ((originalPdfSize - estimatedSize) / originalPdfSize * 100).toFixed(1);
    compressionRatio.textContent = ratio + '%';
    
    // Update color based on compression
    if (ratio > 30) {
        compressionRatio.className = 'font-medium text-green-600';
    } else if (ratio > 15) {
        compressionRatio.className = 'font-medium text-blue-600';
    } else {
        compressionRatio.className = 'font-medium text-orange-600';
    }
}

function compressPdf() {
    if (!pdfFile || isProcessing) return;
    
    isProcessing = true;
    showLoadingState(compressBtn, 'Compressing...');
    
    setTimeout(() => {
        const reader = new FileReader();
        reader.onload = async function() {
            try {
                if (!window.pdfjsLib || !window.PDFLib || !window.PDFLib.PDFDocument) {
                    throw new Error('PDF engine failed to load. Please refresh and try again.');
                }

                const arrayBuffer = reader.result;

                const compressionLevel = parseInt(compressionSlider.value, 10);

                // LOW compression: keep vector PDF, just rewrite (and optionally strip metadata)
                if (compressionLevel === 1) {
                    const doc = await PDFLib.PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

                    if (removeMetadata.checked) {
                        doc.setTitle('');
                        doc.setAuthor('');
                        doc.setSubject('');
                        doc.setKeywords([]);
                        doc.setProducer('');
                        doc.setCreator('');
                    }

                    const bytes = await doc.save({ useObjectStreams: true });
                    const processedBlob = new Blob([bytes], { type: 'application/pdf' });
                    const url = URL.createObjectURL(processedBlob);
                    displayCompressedResult(url, processedBlob.size, originalPdfSize);

                    hideLoadingState(compressBtn, 'Compress PDF');
                    showSuccessAnimation(pdfPreview);
                    showSuccess('PDF saved with minimal changes (best quality).');
                    return;
                }

                // MEDIUM / HIGH compression: rasterize pages to images with gentle settings
                let scale = compressionLevel === 2 ? 0.97 : 0.9;

                const rawQ = parseInt(imageQualitySlider.value, 10) || 80; // 10–100
                let imageQuality;
                if (compressionLevel === 2) {
                    // Medium: high quality (0.85–0.95)
                    const q = Math.max(50, Math.min(100, rawQ));
                    imageQuality = 0.85 + (q - 50) / 50 * 0.10; // 0.85–0.95
                } else {
                    // High: moderate compression but still avoid low quality (0.8–0.9)
                    const q = Math.max(40, Math.min(100, rawQ));
                    imageQuality = 0.8 + (q - 40) / 60 * 0.10; // 0.8–0.9
                }

                // Load original PDF with pdf.js
                const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
                const pdf = await loadingTask.promise;

                // Create a new PDF with rasterized pages
                const outDoc = await PDFLib.PDFDocument.create();

                for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                    const page = await pdf.getPage(pageNum);
                    const viewport = page.getViewport({ scale });

                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;

                    await page.render({ canvasContext: context, viewport }).promise;

                    // Convert page rendering to JPEG at chosen quality
                    const dataUrl = canvas.toDataURL('image/jpeg', imageQuality);
                    const jpgImageBytes = await (await fetch(dataUrl)).arrayBuffer();
                    const jpgImage = await outDoc.embedJpg(jpgImageBytes);

                    const pdfPage = outDoc.addPage([viewport.width, viewport.height]);
                    pdfPage.drawImage(jpgImage, {
                        x: 0,
                        y: 0,
                        width: viewport.width,
                        height: viewport.height,
                    });
                }

                // Optionally strip metadata
                if (removeMetadata.checked) {
                    outDoc.setTitle('');
                    outDoc.setAuthor('');
                    outDoc.setSubject('');
                    outDoc.setKeywords([]);
                    outDoc.setProducer('');
                    outDoc.setCreator('');
                }

                const bytes = await outDoc.save({ useObjectStreams: true });
                const processedBlob = new Blob([bytes], { type: 'application/pdf' });

                const url = URL.createObjectURL(processedBlob);
                displayCompressedResult(url, processedBlob.size, originalPdfSize);

                hideLoadingState(compressBtn, 'Compress PDF');
                showSuccessAnimation(pdfPreview);
                showSuccess('PDF compressed successfully!');
            } catch (err) {
                console.error(err);
                hideLoadingState(compressBtn, 'Compress PDF');
                showError(err?.message || 'Failed to process this PDF.');
            } finally {
                isProcessing = false;
            }
        };
        reader.onerror = function() {
            hideLoadingState(compressBtn, 'Compress PDF');
            showError('Failed to read the PDF file.');
            isProcessing = false;
        };
        reader.readAsArrayBuffer(pdfFile);
    }, 2000);
}

function displayCompressedResult(url, actualSize, originalSize) {
    // Calculate the actual compression achieved
    const savingsPercent = ((originalSize - actualSize) / originalSize * 100).toFixed(1);
    
    pdfPreview.innerHTML = '<div class="text-center">' +
        '<i class="fas fa-file-pdf text-6xl text-green-500 mb-4"></i>' +
        '<p class="text-gray-700 font-medium">Compressed PDF</p>' +
        '<p class="text-sm text-gray-500 mt-2">Original: ' + formatFileSize(originalSize) + '</p>' +
        '<p class="text-sm text-green-600 font-semibold mt-2">Compressed: ' + formatFileSize(actualSize) + '</p>' +
        '<p class="text-sm text-blue-600 font-semibold mt-2">Saved: ' + savingsPercent + '%</p>' +
        '<p class="text-xs text-gray-400 mt-2">PDF with compression details</p>' +
        '</div>';
    
    downloadCompressedBtn.classList.remove('hidden');
    downloadCompressedBtn.onclick = function() {
        downloadImage(url, 'compressed-pdf.pdf');
    };
}

function downloadCompressed() {
    // This is handled by the onclick event set in displayCompressedResult
}
