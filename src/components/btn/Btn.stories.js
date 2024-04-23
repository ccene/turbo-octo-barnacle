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
      options: ['primary', 'secondary', 'success', 'danger']
    },
    type: {
      control: { type: 'select' },
      options: ['button', 'submit', 'reset']
    },
    project: {
      control:{type: 'select'},
      options: ['DIG-0','DIG-1']
    },
    onClick: { action: 'onClick' },

  },
};

// More on writing stories with args: https://storybook.js.org/docs/writing-stories/args
export const V1 = {
  args: {
    version: V1,
    label: 'Button',
  },
};

export const V2 = {
  args: {
    version: V2,
    label: 'Button',
  },
};

