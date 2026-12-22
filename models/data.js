const mongoose=require('mongoose');
const MONGO_URL = "mongodb://127.0.0.1:27017/rental";

main()
  .then(() => {
    console.log("connected to Database");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
};