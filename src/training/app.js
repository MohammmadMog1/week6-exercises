// // const parse = require("path");
// // const pathObj = parse.parse(__filename);
// // console.log(pathObj);

// const os = require("node:os");

// const toGiB = (bytes) => (bytes / 1024 ** 3).toFixed(2);
// const toGB = (bytes) => (bytes / 1000 ** 3).toFixed(2);

// const total = os.totalmem();
// const free = os.freemem();
// const used = total - free;

// console.log(`Total: ${toGiB(total)} GiB (${toGB(total)} GB)`);
// console.log(`Free:  ${toGiB(free)} GiB (${toGB(free)} GB)`);
// console.log(`Used:  ${toGiB(used)} GiB (${toGB(used)} GB)`);

// console.log(process.version);
// console.log(process.platform);
// console.log(process.pid);
// console.log(process.cwd());
// console.log(process.argv);

// const Logger = require("./logger");

// const logger = new Logger();

// // Register a listener
// logger.on("messageLogged", (arg) => {
//   console.log("Listener called!", arg);
// });

// logger.log("test message!");

const EventEmitter = require("events");

// const eventEmitter = new EventEmitter();

// eventEmitter.on("order", () => {
//   console.log("New order received!");
// });

// eventEmitter.emit("order");

// console.log(eventEmitter.eventNames());//array of events names
// console.log(eventEmitter.listeners("order")); //array og callback functions from the event
// console.log(eventEmitter.listenerCount("order"));//number of listener from the event

const http = require("http");

const server = http.createServer((req, res) => {
  
  res.write("hello backend");
  res.end();
});
server.listen(3000);
console.log("hii");
// console.log(server instanceof EventEmitter);//true
