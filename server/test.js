const dns = require("dns");

dns.resolveSrv("_mongodb._tcp.jobify.yillwqu.mongodb.net", (err, records) => {
  console.log("Error:", err);
  console.log("Records:", records);
});
