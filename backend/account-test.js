const assert = require('node:assert/strict');

//test account registration
async function testResgistration()
{
    const response = await fetch('http://localhost:3000/api/register',
    {
        method:'POST',
        headers:{'Content-Type': 'application/json'},
        body:JSON.stringify ({
            username: 'test' + Date.now(),
            email: 'test' + Date.now() + '@example.com',
            password: 'TestPass10027!'
        })
    });

    const result = await response.json();
    assert.equal(response.status, 201);
    assert.equal(result.message,'Account created successfully');

    console.log('PASS: Account registration');

}

//this will test duplicate usernames 
async function testDuplicateNames()
{
    const response = await fetch('http://localhost:3000/api/register',
    {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify
        ({
            username: 'testuser481',
            email: 'duplicate' + Date.now() + '@example.com',
            password: 'TestPass10027!'

        })
    });
    const result = await response.json();
    assert.equal(response.status, 409);
    assert.equal(result.error, 'Username or email already exists');
    console.log('PASS: Duplicate username');
}


async function runTests()
{
    await testResgistration();
    await testDuplicateNames();
}

runTests().catch(console.error);


