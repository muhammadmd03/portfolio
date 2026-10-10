async function test() {
  try {
    const res = await fetch('http://localhost:3000');
    console.log('Status:', res.status);
    const body = await res.text();
    console.log('Body preview:\n', body.slice(0, 500));
  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}

test();
