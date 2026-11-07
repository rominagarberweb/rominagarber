const groq = require('groq')
const client = require('../utils/sanityClient')

module.exports =  async function() {
  return await client.fetch(groq`
    *[_type == "publicist" && coalesce(enabled, true)][0]{
      agency,
      name,
      url
    }
  `)
}
