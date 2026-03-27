const emotionStyles = {
  'Happy':    'vibrant warm colors, golden lighting, bright optimistic mood, high energy, vivid saturation',
  'Sad':      'muted desaturated tones, melancholic soft lighting, overcast gray palette, somber mood, cold shadows',
  'Angry':    'fiery red and orange color grading, aggressive dramatic lighting, high contrast shadows, intense mood',
  'Scary':    'dark atmospheric lighting, heavy fog, mysterious horror tint, tense shadows, pale low-key illumination',
  'Peaceful': 'soft golden hour lighting, pastel color palette, calm serene atmosphere, gentle diffused light, tranquil mood',
  'Neutral':  'balanced natural lighting, realistic colors, neutral tonal balance',
};

const caseStyles = {
  'Landscape':    'wide angle lens, expansive panoramic framing, deep depth of field, sweeping perspective',
  'Portrait':     'close-up portrait framing, shallow depth-of-field, beautiful bokeh, 85mm lens',
  'Action Scene': 'dynamic motion blur framing, fast shutter speed, high kinetic composition',
  'Macro Shot':   'extreme macro photography, super shallow depth of field, sharp fine textures',
  'Aerial View':  "high altitude perspective, top-down bird's eye view framing",
};

const testCases = [
  { prompt: "A sleek silver sports car driving on a coastal highway", emotion: "Happy", case: "Landscape" },
  { prompt: "An old abandoned cabin deep in the woods", emotion: "Scary", case: "Landscape" },
  { prompt: "A futuristic cyborg soldier", emotion: "Angry", case: "Portrait" },
  { prompt: "A cup of hot coffee with steam rising", emotion: "Peaceful", case: "Macro Shot" },
  { prompt: "A bustling cyberpunk city street at night", emotion: "Neutral", case: "Aerial View" },
  { prompt: "A medieval knight swinging a glowing sword", emotion: "Angry", case: "Action Scene" },
  { prompt: "A cute golden retriever puppy looking at the camera", emotion: "Happy", case: "Portrait" },
  { prompt: "A single dying rose on a wooden floor", emotion: "Sad", case: "Macro Shot" },
  { prompt: "A space station orbiting a blue planet", emotion: "Neutral", case: "Landscape" },
  { prompt: "A serene waterfall flowing into a crystal clear pool", emotion: "Peaceful", case: "Landscape" },
];

async function runTests() {
  console.log("Starting 10 Test Cases for AI Horde Pipeline...");
  let successCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const eStyle = emotionStyles[tc.emotion];
    const cStyle = caseStyles[tc.case];
    // Simulate local fallback immediately (since we know Gemini quotas are hit)
    const enhancedPrompt = `${tc.prompt}, ${eStyle}, ${cStyle}, 8k uhd, photorealistic, cinematic composition, dramatic lighting, masterpiece, highly detailed`;

    const payload = {
      prompt: `${enhancedPrompt} ### ugly, blurry, poorly drawn, bad anatomy, watermark, text, signature, low resolution, deformed, mutated`,
      params: {
        sampler_name: "k_euler_a",
        cfg_scale: 7.5,
        width: 512,
        height: 512,
        steps: 25
      },
      nsfw: false,
      censor_nsfw: false,
      trusted_workers: false,
      models: ["Deliberate", "Dreamshaper", "stable_diffusion"],
      r2: true,
      shared: true
    };

    console.log(`\n[Test ${i+1}/10] Generating: "${tc.prompt}"`);

    try {
      const response = await fetch('https://stablehorde.net/api/v2/generate/async', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: '0000000000' },
        body: JSON.stringify(payload)
      });
      const { id } = await response.json();
      console.log(` > Queued with ID: ${id}. Waiting for completion...`);

      let done = false;
      let attempts = 0;
      let imgUrl = "";
      while (!done && attempts < 30) {
        attempts++;
        await new Promise(r => setTimeout(r, 4000));
        const statusRes = await fetch(`https://stablehorde.net/api/v2/generate/status/${id}`);
        const status = await statusRes.json();

        if (status.faulted) throw new Error("Faulted");
        if (status.done && status.generations && status.generations.length > 0) {
          imgUrl = status.generations[0].img;
          done = true;
        } else {
          process.stdout.write(".");
        }
      }

      if (imgUrl) {
        console.log(`\n > SUCCESS! URL: ${imgUrl}`);
        successCount++;
      } else {
        console.log(`\n > TIMEOUT! Failed to generate in time.`);
      }

    } catch (e) {
      console.log(`\n > ERROR: ${e.message}`);
    }
  }
  console.log(`\n--- Completed 10 Test Cases. Success: ${successCount}/10 ---`);
}

runTests();
