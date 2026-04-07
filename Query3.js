// Query3.js
// Compute how many distinct users are in the dataset.
// Use a Redis Set called screen_names — sets automatically ignore duplicates
// so at the end the size of the set = number of unique users.

const { createClient } = require("redis")
const { MongoClient } = require("mongodb")

const mongoClient = new MongoClient("mongodb://localhost:27017")
const redisClient = createClient({ url: "redis://127.0.0.1:6379" })

async function main() {
  await mongoClient.connect()
  await redisClient.connect()

  const tweets = mongoClient.db("ieeevisTweets").collection("tweet")

  // add every screen_name to the set (duplicates are ignored automatically)
  const cursor = tweets.find({})
  for await (const tweet of cursor) {
    await redisClient.sAdd("screen_names", tweet.user.screen_name)
  }

  // the size of the set = number of distinct users
  const users = await redisClient.sMembers("screen_names")
  console.log(`Distinct users: ${users.length}`)

  await mongoClient.close()
  await redisClient.disconnect()
}

main()
