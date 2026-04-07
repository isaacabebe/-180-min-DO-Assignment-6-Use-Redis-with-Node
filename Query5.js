// Query5.js
// Create a structure to get all tweets for a specific user.
// Two parts:
//   1. A List per user: tweets:<screen_name> -> [tweet_id1, tweet_id2, ...]
//   2. A Hash per tweet: tweet:<id> -> { user_name, text, created_at }

const { createClient } = require("redis")
const { MongoClient } = require("mongodb")

const mongoClient = new MongoClient("mongodb://localhost:27017")
const redisClient = createClient({ url: "redis://127.0.0.1:6379" })

async function main() {
  await mongoClient.connect()
  await redisClient.connect()

  const tweets = mongoClient.db("ieeevisTweets").collection("tweet")

  const cursor = tweets.find({})
  for await (const tweet of cursor) {
    // store tweet attributes in a hash keyed by tweet id
    await redisClient.hSet(`tweet:${tweet.id_str}`, {
      user_name: tweet.user.screen_name,
      text: tweet.text,
      created_at: tweet.created_at
    })

    // add the tweet id to that user's list
    await redisClient.rPush(`tweets:${tweet.user.screen_name}`, tweet.id_str)
  }

  // test: get all tweets for one user and print them
  const testUser = "datasciencebot_"
  const tweetIds = await redisClient.lRange(`tweets:${testUser}`, 0, -1)
  console.log(`\nTweets for @${testUser}:`)
  for (const id of tweetIds) {
    const t = await redisClient.hGetAll(`tweet:${id}`)
    console.log(t)
  }

  await mongoClient.close()
  await redisClient.disconnect()
}

main()
