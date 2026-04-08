const readline = require('readline/promises');
const fs = require('fs');
const path = require('path');
const { ChatMistralAI } = require('@langchain/mistralai');
const {HumanMessage , tool, createAgent} = require('langchain');
const { sendEmail } = require('./mail.service');
const { z } = require('zod');

const emailTool = tool(
    sendEmail,
    {
      name: 'send_email',
      description: 'Use this tool to send an email',
      schema: z.object({
        to: z.string().email().describe('The recipient email address'),
        subject: z.string().max(100).describe('The subject of the email'),
        html: z.string().max(1000).describe('The HTML content of the email')
      })
    }
);


require('dotenv').config();



const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const model = new ChatMistralAI({
    model: 'mistral-small-latest',
})

const agent = createAgent({
    model,
    tools: [emailTool],
});

const messages = [];

async function main() {
  while (true) {
    const userInput = await rl.question('\x1b[32mYou: \x1b[0m');
    

    messages.push(new HumanMessage(userInput));

    const response = await agent.invoke({ messages });
    messages.push(response.messages[response.messages.length-1].content);

    console.log(`\x1b[34mAI: \x1b[0m${response.messages[response.messages.length-1].content}`);
  }
}

main();


