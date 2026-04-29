const jwt = require('jsonwebtoken');
const http = require('http');

// Create token mocking SchoolController logic for loginID 987654
const token = jwt.sign(
  { loginID: '987654', adminId: 'e5681799-c3f0-4d86-b86a-43705db1f025' },
  'scretkey'
);

const options = {
  hostname: '127.0.0.1',
  port: 8000,
  path: '/user_roles', // Wait, this needs to be announcements/paginated?page=1&limit=5, but let's test how the API handles it
  path: '/school/announcements/paginated?page=1&limit=5',
  method: 'GET',
  headers: {
    'token': token
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    console.log('Response:', data);
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.end();
