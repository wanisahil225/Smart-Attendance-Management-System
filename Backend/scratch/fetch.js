const jwt = require('jsonwebtoken');
const http = require('http');

const token = jwt.sign(
  { loginID: '987654', adminId: 'e5681799-c3f0-4d86-b86a-43705db1f025' },
  'scretkey'
);

const options = {
  hostname: '127.0.0.1',
  port: 8000,
  path: '/announcements/paginated?page=1&limit=5',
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
     if (data) {
        try {
            const parsed = JSON.parse(data);
            console.log('Announcements count:', parsed.announcements ? parsed.announcements.length : 0);
            if (parsed.announcements) {
                 parsed.announcements.forEach(a => console.log(a.id, a.title, a.isActive, a.adminId));
            } else {
                 console.log(data);
            }
        } catch(e) {
            console.log(data);
        }
     }
  });
});

req.on('error', (e) => {
  console.error(`Problem: ${e.message}`);
});

req.end();
