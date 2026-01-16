document.addEventListener('DOMContentLoaded', () => {
    
    // ================= 1. THE REAL LOADER =================
    // وظيفة اللودر ده إنه يتأكد إن الصور التقيلة حملت فعلاً قبل ما يفتح الموقع
    const loader = document.getElementById('loader');
    const bar = document.getElementById('bar');
    const images = document.querySelectorAll('img');
    const totalImages = images.length;
    let loadedImages = 0;

    function updateProgress() {
        loadedImages++;
        const progress = (loadedImages / totalImages) * 100;
        bar.style.width = `${progress}%`;

        if (loadedImages >= totalImages) {
            finishLoading();
        }
    }

    function finishLoading() {
        // ندي فرصة صغيرة للبار يكمل للآخر
        setTimeout(() => {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none'; // عشان ميعطلش الكليكات
            
            // نبدأ أنيميشن أول سكشن
            observeSections(); 
        }, 500);
    }

    if (totalImages === 0) {
        finishLoading(); // لو مفيش صور أصلاً
    } else {
        images.forEach(img => {
            if (img.complete) {
                updateProgress(); // الصورة كانت في الكاش وحملت خلاص
            } else {
                img.onload = updateProgress;
                img.onerror = updateProgress; // حتى لو الصورة باظت، نكمل تحميل عشان الموقع ميقفش
            }
        });
    }

    // ================= 2. INTERSECTION OBSERVER (ANIMATIONS) =================
    // البديل الحديث والآمن للـ Scroll Events
    const observerOptions = {
        root: document.querySelector('#smooth-wrapper'), // الكونتينر بتاع السكرول
        threshold: 0.5 // الأنيميشن يشتغل لما 50% من السكشن يظهر
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // ضيف كلاس active لما السكشن يظهر
                entry.target.classList.add('in-view');
                // (اختياري) لو عايز الأنيميشن يتعاد كل مرة، شيل السطر ده.
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    function observeSections() {
        const sections = document.querySelectorAll('.slide');
        sections.forEach(sec => observer.observe(sec));
    }

    // ================= 3. CUSTOM CURSOR =================
    // نشغله بس على الأجهزة اللي بتدعم الماوس (عشان نوفر أداء في الموبايل)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const dot = document.querySelector('.cursor-dot');
        const circle = document.querySelector('.cursor-circle');
        
        // حركة ناعمة للماوس
        let mouseX = 0, mouseY = 0;
        let circleX = 0, circleY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // النقطة تتحرك فوراً
            dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        });

        // الدايرة تتحرك بـ Delay بسيط (Lerp effect)
        function animateCursor() {
            circleX += (mouseX - circleX) * 0.15; // 0.15 سرعة التأخير
            circleY += (mouseY - circleY) * 0.15;
            
            circle.style.transform = `translate(${circleX}px, ${circleY}px) translate(-50%, -50%)`;
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // تكبير الماوس على اللينكات
        const interactiveElements = document.querySelectorAll('a, button, .menu-btn, .grid-item');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    }
});