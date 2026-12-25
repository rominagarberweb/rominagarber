const { DateTime } = require("luxon")
const util = require('util')
const CleanCSS = require("clean-css")
const Image = require("@11ty/eleventy-img")
const pluginRss = require("@11ty/eleventy-plugin-rss");

module.exports = function(eleventyConfig) {
  eleventyConfig.addPlugin(pluginRss);

  eleventyConfig.addNunjucksAsyncShortcode("responsiveImage", async function(src, alt) {
    if(alt === undefined) {
      throw new Error(`Missing \`alt\` on responsiveImage from: ${src}`);
    }

    let stats = await Image(src, {
      formats: ['webp', 'jpeg'],
      widths: [200, 400],
      urlPath: '/images/',
      outputDir: './_site/images/'
    })
    let lowestSrc = stats.jpeg[0]
    let sizes = "(max-width: 200px) 100vw, 200px"

    // Iterate over formats and widths
    return `<picture>
     ${Object.values(stats).map(imageFormat => {
       return `  <source type="image/${imageFormat[0].format}" srcset="${imageFormat.map(entry => `${entry.url} ${entry.width}w`).join(", ")}" sizes="${sizes}">`
     }).join("\n")}
       <img
         alt="${alt}"
         src="${lowestSrc.url}"
         width="${lowestSrc.width}"
         height="${lowestSrc.height}">
     </picture>`
  })

  eleventyConfig.addFilter("dateToRfc3339", function (date) {
    let newDate = new Date(date);
    let s = newDate.toISOString();
  
    // remove milliseconds
    let split = s.split(".");
    split.pop();
  
    return split.join("") + "Z";
  });

  eleventyConfig.addFilter("htmlBaseUrl", function(content, base) {
    return content.replace(/(href|src)="([^"]*)"/g, (match, p1, p2) => {
      if (p2.startsWith('http') || p2.startsWith('//')) {
        return match;
      }
      return `${p1}="${base}${p2}"`;
    });
  });

  eleventyConfig.addFilter("addPathPrefixToFullUrl", function(url, prefix) {
    if (url.startsWith('http') || url.startsWith('//')) {
      return url;
    }
    return `${prefix}${url}`;
  });

  eleventyConfig.addFilter("getNewestCollectionItemDate", function(collection) {
    if (!collection || !collection.length) {
      return null;
    }
    return collection.reduce((latest, item) => {
      const itemDate = new Date(item.date);
      return itemDate > latest ? itemDate : latest;
    }, new Date(0));
  });

  // https://www.11ty.io/docs/quicktips/inline-css/
  eleventyConfig.addFilter("cssmin", function(code) {
    return new CleanCSS({}).minify(code).styles
  })

  eleventyConfig.addFilter("debug", function(value) {
    return util.inspect(value, {compact: false})
  })

  eleventyConfig.addFilter("readableDate", dateObj => {
    const dateOptions = { month: 'long', day: 'numeric', year: 'numeric' }
    return new Date(dateObj).toLocaleString('en-US', dateOptions)
  })

  eleventyConfig.addFilter("readableTime", dateObj => {
    const timeOptions = { hour12: true, hour: '2-digit', minute: '2-digit' }
    return new Date(dateObj).toLocaleString('en-US', timeOptions)
  })

  eleventyConfig.addFilter("eventsExcludePast", obj => {
    const result = obj.filter(el => new Date(el.data.event.content.schedule.from) >= new Date())
    return result
  })

  eleventyConfig.addFilter("eventsExcludeFuture", obj => {
    const result = obj.filter(el => new Date(el.data.event.content.schedule.from) < new Date())
    return result
  })

  // https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#valid-date-string
  eleventyConfig.addFilter('htmlDateString', (dateObj) => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toFormat('yyyy-LL-dd')
  })

  let markdownIt = require("markdown-it")
  let markdownItAnchor = require("markdown-it-anchor")
  const markdownItOptions = {
    html: true,
    breaks: true,
    linkify: true
  }
  let opts = {
    permalink: true,
    permalinkClass: "direct-link",
    permalinkSymbol: "#"
  }

  eleventyConfig.setLibrary("md", markdownIt(markdownItOptions)
    .use(markdownItAnchor, opts)
  )

  eleventyConfig.addFilter("markdownify", function(value) {
    if (value === undefined || value === null || value === '') return ''
    const md = new markdownIt(markdownItOptions)
    return md.render(String(value))
  })

  eleventyConfig.addFilter("contrastColor", function(hexColor) {
    if (!hexColor || typeof hexColor !== "string") {
      return "#000000"
    }

    let hex = hexColor.trim().replace("#", "")
    if (hex.length === 3) {
      hex = hex.split("").map(ch => ch + ch).join("")
    }
    if (hex.length !== 6) {
      return "#000000"
    }

    const r = parseInt(hex.slice(0, 2), 16) / 255
    const g = parseInt(hex.slice(2, 4), 16) / 255
    const b = parseInt(hex.slice(4, 6), 16) / 255

    const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
    const rl = toLinear(r)
    const gl = toLinear(g)
    const bl = toLinear(b)

    const luminance = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl

    return luminance > 0.25 ? "#000000" : "#ffffff"
  })

  eleventyConfig.addFilter("accessibleColor", function(foreground, background, minRatio) {
    const target = typeof minRatio === "number" ? minRatio : 4.5

    const parseHex = (value) => {
      if (!value || typeof value !== "string") return null
      let hex = value.trim().replace("#", "")
      if (hex.length === 3) {
        hex = hex.split("").map(ch => ch + ch).join("")
      }
      if (hex.length !== 6 || /[^0-9a-fA-F]/.test(hex)) return null
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
      ]
    }

    const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
    const luminance = ([r, g, b]) =>
      0.2126 * toLinear(r / 255) + 0.7152 * toLinear(g / 255) + 0.0722 * toLinear(b / 255)
    const contrast = (a, b) => {
      const L1 = luminance(a)
      const L2 = luminance(b)
      const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1]
      return (hi + 0.05) / (lo + 0.05)
    }
    const toHex = ([r, g, b]) =>
      `#${[r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`

    const fg = parseHex(foreground)
    const bg = parseHex(background)
    if (!fg || !bg) return foreground || "#000000"
    if (contrast(fg, bg) >= target) return `#${foreground.trim().replace("#", "").length === 3
      ? foreground.trim().replace("#", "").split("").map(ch => ch + ch).join("")
      : foreground.trim().replace("#", "")}`

    const lighten = luminance(bg) < 0.4
    for (let step = 1; step <= 100; step++) {
      const next = fg.map(channel => lighten
        ? channel + (255 - channel) * (step / 100)
        : channel * (1 - step / 100)
      )
      if (contrast(next, bg) >= target) return toHex(next)
    }

    return lighten ? "#ffffff" : "#000000"
  })

  // Passthrough copy
  eleventyConfig.addPassthroughCopy('images')
  eleventyConfig.addPassthroughCopy('fonts')
  eleventyConfig.addPassthroughCopy('scripts')
  eleventyConfig.addPassthroughCopy('pdfs')

  eleventyConfig.addShortcode("youtube", (videoURL, title) => {
		const url = new URL(videoURL);
		const id = url.searchParams.get("v");
		return `
	<iframe class="yt-shortcode" src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube video player${
		  title ? ` for ${title}` : ""
		}" frameborder="0" allowfullscreen></iframe>
	`;
	});

  return {
    templateFormats: [
      "md",
      "njk",
      "html",
      "liquid",
      "pdf"
    ],

    // If your site lives in a different subdirectory, change this.
    // Leading or trailing slashes are all normalized away, so don’t worry about it.
    // If you don’t have a subdirectory, use "" or "/" (they do the same thing)
    // This is only used for URLs (it does not affect your file structure)
    pathPrefix: "/",

    markdownTemplateEngine: "liquid",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
    passthroughFileCopy: true,
    dir: {
      input: ".",
      includes: "_includes",
      data: "_data",
      output: "_site"
    }
  }
}
