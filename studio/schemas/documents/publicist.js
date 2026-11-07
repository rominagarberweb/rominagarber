import {defineField, defineType} from 'sanity'
import {MdHeadsetMic} from 'react-icons/md'

export default defineType({
  name: 'publicist',
  type: 'document',
  title: 'Publicist',
  icon: MdHeadsetMic,
  fields: [
    defineField({
      name: 'enabled',
      type: 'boolean',
      title: 'Show on the site',
      description:
        'Turn this off and publish to hide the publicist. You can leave the name, agency, and URL in place, or clear them.',
      initialValue: true,
      options: {
        layout: 'switch'
      }
    }),
    defineField({
      name: 'name',
      type: 'string',
      title: 'Name',
      validation: Rule =>
        Rule.custom((value, context) => {
          if (context.document?.enabled === false) return true
          if (!value?.trim()) return 'Required'
          return true
        })
    }),
    defineField({
      name: 'agency',
      type: 'string',
      title: 'Agency',
      validation: Rule =>
        Rule.custom((value, context) => {
          if (context.document?.enabled === false) return true
          if (!value?.trim()) return 'Required'
          return true
        })
    }),
    defineField({
      title: 'URL',
      name: 'url',
      type: 'url',
      validation: Rule =>
        Rule.custom((value, context) => {
          if (context.document?.enabled === false) return true
          if (!value?.trim()) return 'Required'
          return true
        })
    })
  ]
})
