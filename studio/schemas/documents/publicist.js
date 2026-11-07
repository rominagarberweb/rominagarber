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
        'Turn this off and publish to hide the publicist. The name, agency, and URL stay saved.',
      initialValue: true,
      options: {
        layout: 'switch'
      }
    }),
    defineField({
      name: 'name',
      type: 'string',
      title: 'Name',
      validation: Rule => Rule.required()
    }),
    defineField({
      name: 'agency',
      type: 'string',
      title: 'Agency',
      validation: Rule => Rule.required()
    }),
    defineField({
      title: 'URL',
      name: 'url',
      type: 'url',
      validation: Rule => Rule.required()
    })
  ]
})
