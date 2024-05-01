import { createButton } from './Btn';

// More on how to set up stories at: https://storybook.js.org/docs/writing-stories
export default {
  title: 'Components/Button',
  tags: ['autodocs'],
  render: ({ label, ...args }) => {
    // You can either use a function to create DOM elements or use a plain html string!
    // return `<div>${label}</div>`;
    return createButton({ label, ...args });
  },
  argTypes: {
    label: { control: 'text' },
    version: {
      control: { type: 'select' },
      options: ['v1', 'v2']
    },
    variant:{
      control: { type: 'select' },
      options: ['primary', 'secondary']
    },
    project: {
      control:{type: 'select'},
      options: ['DIG-0','DIG-1']
    },

  },
};

// More on writing stories with args: https://storybook.js.org/docs/writing-stories/args
export const v1 = {
  args: {
    version: 'v1',
    variant: 'primary',
    label: 'Button',
  },
};
export const v1Secondary = {
  args: {
    version: 'v1',
    variant: 'secondary',
    label: 'Button',
  },
};
export const v2 = {
  args: {
    version: 'v2',
    variant: 'primary',
    label: 'Button',
  },
};
export const v2Secondary = {
  args: {
    version: 'v2',
    variant: 'secondary',
    label: 'Button',
  },
};

