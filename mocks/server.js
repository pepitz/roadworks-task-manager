const jsonServer = require('json-server');
const auth = require('json-server-auth');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

server.use((req, res, next) => {
  setTimeout(next, 400);
});

server.use(jsonServer.rewriter({ '/api/*': '/$1' }));

server.db = router.db;

server.use(auth);
server.use(router);

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Mock API with auth running on http://localhost:${port}`);
});
