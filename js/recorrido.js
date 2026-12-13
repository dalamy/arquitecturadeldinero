(() => {
    const hero = document.querySelector('.hero');
    const canvas = hero.querySelector('#plan');
    if (typeof crearMaqueta !== 'function' || !canvas.getContext('2d')) return;

    const render = crearMaqueta(canvas);
    const controls = hero.querySelector('.film-controls');
    const track = controls.querySelector('.film-track');
    const caption = controls.querySelector('.film-caption');
    const tool = caption.querySelector('a');
    const story = hero.querySelector('.film-story');
    const question = story.querySelector('span');
    const emphasis = story.querySelector('em');
    const answer = story.querySelector('p');
    const toggle = controls.querySelector('.film-toggle');
    const sound = controls.querySelector('.film-audio');
    const watch = hero.querySelector('#watchFilm');
    let guided = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 6;
    const steps = [
        ['plata', 'Cobraste.', '¿Y ahora?', 'Registrá lo que cobrás y lo que gastás para saber cuánto te queda cada mes.'],
        ['flujo', '¿Por dónde se va', 'tu plata?', 'Seguí el camino de tus ingresos y detectá por dónde se te va la plata.'],
        ['fondos', '¿Para qué estás', 'ahorrando?', 'Separá tus ahorros por objetivo, desde un imprevisto hasta tu próxima casa.'],
        ['inflacion', '¿Por qué el changuito', 'cuesta más?', 'Mirá cómo subieron los precios y qué pasó con tu poder de compra.'],
        ['conversor', '¿Cuánto sería', 'en plata de hoy?', 'Actualizá un monto en pesos o dólares para comparar precios de distintas fechas.'],
        ['vivienda', '¿Casa propia', 'o alquiler?', 'Compará tu patrimonio al comprar una casa o al alquilar e invertir la diferencia.'],
        ['inversion', '¿Y si invertís', 'todos los meses?', 'Simulá cómo podría crecer tu inversión con aportes mensuales e interés compuesto.'],
        ['coast', '¿Cuándo podrías', 'dejar de aportar?', 'Calculá cuánto necesitás invertir hoy para llegar al retiro sin nuevos aportes.'],
        ['retiro', '¿Cómo querés vivir', 'cuando te jubiles?', 'Estimá cuánto capital necesitás para jubilarte y cuántos años podría durarte.']
    ].map(([id, question, emphasis, text], i) => {
        const title = document.getElementById(id + 'Titulo');
        const link = title.closest('article').querySelector('a');
        const button = document.createElement('button');
        button.type = 'button';
        button.title = title.textContent;
        button.setAttribute('aria-label', 'Etapa ' + (i+1) + ' · ' + title.textContent);
        button.addEventListener('click', () => select(i));
        track.append(button);
        const category = title.closest('article').querySelector('.card-category').textContent;
        return { title: title.textContent, link, text, button, question, emphasis, category };
    });

    let index = 0, phase = 0, elapsed = 0;
    let playing = !motion.matches;
    let visible = true, reading = false;
    let ended = false;
    let frame, last, audio, beat = -1;

    function select(i) {
        ended = false;
        index = (i+steps.length) % steps.length;
        phase = 0;
        beat = -1;
        const step = steps[index];
        caption.querySelector('.film-index').textContent = '0' + (index+1) + ' / 0' + steps.length;
        tool.href = step.link.href;
        tool.target = step.link.target;
        tool.rel = step.link.rel;
        tool.replaceChildren(step.title, ...Array.from(step.link.children, el => el.cloneNode(true)));
        caption.querySelector('p').textContent = guided ? step.category : step.text;
        question.textContent = step.question;
        emphasis.textContent = step.emphasis;
        answer.textContent = step.text;
        steps.forEach(({button}, j) => {
            if (j === index) button.setAttribute('aria-current', 'step');
            else button.removeAttribute('aria-current');
            button.style.setProperty('--progress', j < index ? 1 : 0);
        });
        paint();
    }

    function paint() {
        // Al elegir una escena en pausa, mostrar la ilustración ya armada.
        const position = !playing && (phase < 2 || phase > 5.5) ? 3 : phase;
        render(index, position, elapsed);
        if (guided) {
            const fade = Math.min(1, position/.45, (duration-position)/.42);
            story.style.opacity = fade;
            story.style.transform = 'translateY(' + (1-fade)*14 + 'px)';
            answer.style.opacity = Math.min(1, Math.max(0, (position-.4)*2));
        }
        steps[index].button.style.setProperty('--progress', phase/duration);
    }

    function tick(now) {
        frame = requestAnimationFrame(tick);
        if (!last) last = now;
        if (now-last < 1000/32) return;
        const delta = Math.min(.1, (now-last)/1000);
        last = now;
        elapsed += delta;
        phase += delta;
        if (phase >= duration && index === steps.length-1 && guided) {
            playing = false;
            ended = true;
            phase = duration;
            question.textContent = 'Diseñá un sistema.';
            emphasis.textContent = 'Construí tu libertad.';
            answer.textContent = 'Elegí una herramienta y empezá por la decisión que tenés que tomar hoy.';
            caption.querySelector('p').textContent = 'Recorrido completo';
            paint();
            sync();
            return;
        }
        if (phase >= duration) select(index+1);
        else paint();
        if (audio && sound.getAttribute('aria-pressed') === 'true') playMusic();
    }

    function sync() {
        cancelAnimationFrame(frame);
        last = 0;
        const running = playing && visible && !document.hidden && !reading;
        if (running) frame = requestAnimationFrame(tick);
        toggle.classList.toggle('paused', !playing);
        toggle.setAttribute('aria-label', playing ? 'Pausar recorrido' : 'Reproducir recorrido');
        caption.setAttribute('aria-live', playing ? 'off' : 'polite');
        if (audio) {
            if (running && sound.getAttribute('aria-pressed') === 'true') audio.resume();
            else audio.suspend();
        }
    }

    // Un acorde por escena y un arpegio suave a 80 pulsos por minuto.
    const chords = [[50,57,64,66], [45,52,59,61], [47,54,61,62], [43,50,57,59],
        [40,47,54,55], [45,52,59,62], [47,54,61,66], [43,50,57,62], [50,57,61,64]];
    function playMusic() {
        const pulse = Math.floor(phase/.75);
        if (pulse === beat) return;
        beat = pulse;
        const chord = chords[index];
        const notes = pulse === 0 ? chord : [chord[[0,2,3,1,2,1,3,2][pulse]]+12];
        for (const note of notes) {
            const tone = audio.createOscillator();
            const gain = audio.createGain();
            const t = audio.currentTime;
            tone.frequency.value = 440 * 2**((note-69)/12);
            gain.gain.setValueAtTime(0,t);
            gain.gain.linearRampToValueAtTime(.045,t+.08);
            gain.gain.exponentialRampToValueAtTime(.0001,t+(pulse ? 2.6 : 6));
            tone.connect(gain).connect(audio.destination);
            tone.start(t);
            tone.stop(t+6);
        }
    }

    sound.hidden = !window.AudioContext;
    sound.addEventListener('click', () => {
        audio ??= new AudioContext();
        const enabled = sound.getAttribute('aria-pressed') !== 'true';
        sound.setAttribute('aria-pressed', String(enabled));
        sound.setAttribute('aria-label', enabled ? 'Silenciar música' : 'Activar música');
        beat = -1;
        if (enabled) {
            playing = true;
            if (ended) select(0);
        }
        sync();
    });

    toggle.addEventListener('click', () => {
        playing = !playing;
        if (ended) select(0);
        if (!playing && (phase < .9 || phase > 5.5)) paint();
        sync();
    });
    controls.querySelector('.film-back').addEventListener('click', () => select(index-1));
    controls.querySelector('.film-next').addEventListener('click', () => select(index+1));
    controls.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        select(index+(e.key === 'ArrowRight' ? 1 : -1));
        if (track.contains(e.target)) steps[index].button.focus();
    });

    // Mantener estable el destino mientras la persona lee o enfoca el enlace.
    for (const event of ['mouseenter','mouseleave','focus','blur']) {
        tool.addEventListener(event, () => {
            reading = tool.matches(':focus') || (matchMedia('(hover: hover)').matches && tool.matches(':hover'));
            sync();
        });
    }

    watch.addEventListener('click', () => {
        guided = !guided;
        hero.classList.toggle('guided', guided);
        watch.setAttribute('aria-pressed', String(guided));
        watch.querySelector('span').textContent = guided ? 'Volver al inicio' : 'Ver recorrido';
        playing = guided || (playing && !motion.matches);
        select(0);
        sync();
    });

    motion.addEventListener('change', () => {
        if (motion.matches) { playing = false; sync(); paint(); }
    });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(canvas);

    controls.hidden = false;
    watch.hidden = false;
    select(0);
    sync();
})();
