async function testRaceCondition() {
  try {
    // 1. Fetch an expert
    const expertsRes = await fetch('http://localhost:5001/experts');
    const data = await expertsRes.json();
    const expert = data.experts[0];
    
    // 2. Prepare booking payload
    const payload = {
      expertId: expert._id,
      name: 'Race Tester',
      email: 'race@tester.com',
      phone: '0000000000',
      date: '2026-06-01',
      timeSlot: '12:00',
      notes: 'Testing Race Condition'
    };
    
    const reqOptions = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    };

    // 3. Fire two requests at the exact same time
    console.log('Firing two simultaneous booking requests...');
    const req1 = fetch('http://localhost:5001/bookings', reqOptions);
    const req2 = fetch('http://localhost:5001/bookings', reqOptions);
    
    const results = await Promise.allSettled([req1, req2]);
    
    for (let i = 0; i < results.length; i++) {
      const res = results[i];
      if (res.status === 'fulfilled') {
        const status = res.value.status;
        const responseData = await res.value.json();
        console.log(`Request ${i + 1}: Completed (${status}) - ${responseData.message}`);
      } else {
        console.log(`Request ${i + 1}: Failed`);
      }
    }
  } catch (err) {
    console.error('Error in test:', err.message);
  }
}

testRaceCondition();
