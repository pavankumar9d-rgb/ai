const cases = [
  {prompt: 'A magical forest with glowing trees', style: 'Ethereal'},
  {prompt: 'A retro futuristic neon city at night, rain', style: 'Cyberpunk'},
  {prompt: 'A fierce tiger made of starlight', style: 'Fantasy'},
  {prompt: 'A tranquil zen garden with a koi pond', style: 'Nature'},
  {prompt: 'An astronaut discovering an alien ruin', style: 'Cinematic'}
];

async function runTests() {
  let successCount = 0;
  for(let i=0; i<cases.length; i++) {
    console.log(`\n===========================================`);
    console.log(`Test ${i+1}: ${cases[i].prompt}`);
    try {
      const res = await fetch('http://localhost:8000/generate-image', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...cases[i]})
      });
      const data = await res.json();
      
      console.log(`Status: ${res.status}`);
      console.log(`Engine: ${data.engine}`);
      
      if (res.status === 200 && (data.url || data.image)) {
        console.log(`Response length: ${data.url ? data.url.length : data.image.length} chars`);
        console.log(`PASS: Valid image generated.`);
        successCount++;
      } else {
         console.log(`FAIL: Missing valid URL or Image data. Error:`, data);
      }
    } catch(e) {
      console.log(`FAIL: Request Exception - ${e.message}`);
    }
  }
  
  console.log(`\n===========================================`);
  console.log(`FINAL RESULT: ${successCount} / 5 PASSED`);
  if (successCount === 5) {
     console.log(`INDUSTRY DEMO READY.`);
  }
}
runTests();
