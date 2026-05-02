import { t, getCurrentLanguage, getSpeechLangCode } from '../../utils/i18n.js';

export function renderSpeechTest(container, onComplete) {
  let recognition = null;
  let isRecording = false;
  let transcript = '';
  let wordCount = 0;
  let startTime = Date.now();
  let timerInterval = null;
  let timeLeft = 60;

  const ANIMAL_WORDS = {
    en: ['cat','dog','bird','fish','lion','tiger','bear','elephant','snake','horse','cow','pig','chicken','duck','goat','sheep','deer','wolf','fox','rabbit','mouse','rat','frog','turtle','whale','dolphin','shark','eagle','hawk','owl','parrot','monkey','gorilla','zebra','giraffe','hippo','rhino','penguin','ant','bee','butterfly','spider','crab','octopus','squid','bat','camel','leopard','cheetah','panther'],
    hi: ['बिल्ली','कुत्ता','पक्षी','मछली','शेर','बाघ','भालू','हाथी','सांप','घोड़ा','गाय','सूअर','मुर्गी','बत्तख','बकरी','भेड़','हिरण','भेड़िया','लोमड़ी','खरगोश','चूहा','मेंढक','कछुआ','बंदर','ज़ेबरा','ऊंट'],
  };

  function render() {
    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.speech')}</h1><p>Verbal Fluency Test</p></div>
        <div class="test-progress"><div class="step active"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.speech.instruction')}</strong><br>Speak clearly into your microphone. The AI will count unique animals.</div>
          <div class="timer-display" id="speech-timer">60</div>
          <div class="mic-indicator" id="mic-btn" title="Click to start">🎤</div>
          <p style="text-align:center;color:var(--text-muted);font-size:0.85rem" id="mic-status">${t('test.speech.start')}</p>
          <div class="transcript-box" id="transcript-box">Words will appear here as you speak...</div>
          <div style="display:flex;justify-content:space-between;margin-top:12px">
            <span style="color:var(--text-muted);font-size:0.85rem">Words detected: <strong id="word-count-display" style="color:var(--accent-cyan)">0</strong></span>
            <button class="btn btn-primary btn-sm" id="speech-done" style="display:none">${t('test.submit')}</button>
          </div>
        </div>
      </div>`;

    const micBtn = document.getElementById('mic-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback: manual text input
      document.getElementById('mic-status').textContent = 'Speech API not available. Type animals instead:';
      micBtn.style.display = 'none';
      document.getElementById('transcript-box').innerHTML = `<input type="text" id="manual-speech" class="form-input" placeholder="Type animal names separated by commas...">`;
      document.getElementById('speech-done').style.display = 'inline-flex';
      document.getElementById('speech-done').addEventListener('click', () => {
        const input = document.getElementById('manual-speech').value;
        const words = input.split(/[,\s]+/).filter(Boolean);
        finishTest(words);
      });
      return;
    }

    micBtn.addEventListener('click', () => {
      if (!isRecording) startRecording();
      else stopRecording();
    });
  }

  function startRecording() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = getSpeechLangCode(getCurrentLanguage());

    isRecording = true;
    transcript = '';
    startTime = Date.now();
    timeLeft = 60;

    document.getElementById('mic-btn').classList.add('recording');
    document.getElementById('mic-status').textContent = t('test.speech.stop');
    document.getElementById('speech-done').style.display = 'inline-flex';

    timerInterval = setInterval(() => {
      timeLeft--;
      const el = document.getElementById('speech-timer');
      if (el) el.textContent = timeLeft;
      if (timeLeft <= 0) stopRecording();
    }, 1000);

    recognition.onresult = (e) => {
      let interim = '';
      let final = '';
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      transcript = final;
      const box = document.getElementById('transcript-box');
      if (box) box.textContent = final + (interim ? `[${interim}]` : '');

      const words = final.trim().split(/\s+/).filter(Boolean);
      const wc = document.getElementById('word-count-display');
      if (wc) wc.textContent = words.length;
    };

    recognition.onerror = (e) => { console.error('Speech error:', e.error); };
    recognition.onend = () => { if (isRecording && timeLeft > 0) recognition.start(); };
    recognition.start();
  }

  function stopRecording() {
    isRecording = false;
    if (recognition) recognition.stop();
    if (timerInterval) clearInterval(timerInterval);
    document.getElementById('mic-btn')?.classList.remove('recording');
    document.getElementById('mic-status').textContent = 'Recording stopped';

    const words = transcript.trim().split(/\s+/).filter(Boolean);
    finishTest(words);
  }

  function finishTest(words) {
    const lang = getCurrentLanguage();
    const animals = ANIMAL_WORDS[lang] || ANIMAL_WORDS.en;
    const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))];
    const animalMatches = uniqueWords.filter(w => animals.some(a => a.toLowerCase() === w));

    // Scoring: count unique relevant words, max ~25 for healthy adult
    const score = Math.min(100, Math.round((animalMatches.length / 20) * 100));
    const elapsed = Date.now() - startTime;

    // Simple speech analysis
    const repetitions = words.length - uniqueWords.length;
    const wordsPerSecond = words.length / (elapsed / 1000);

    onComplete({
      score, max_score: 100, response_time_ms: elapsed,
      raw_data: {
        total_words: words.length, unique_words: uniqueWords.length,
        animal_matches: animalMatches.length, repetitions,
        words_per_second: Math.round(wordsPerSecond * 100) / 100,
        transcript: transcript.slice(0, 500)
      }
    });
  }

  render();
}
