const knowledgePrompt = (text) => {
  return `
You have been provided with a text which should be transformed into a knowledge base (KB) suitable for use by a chatbot.

Follow these steps to complete the task:

Step 1: Extract key pieces of information from the input text, focusing on important facts, definitions, procedures, or any other relevant data.
Step 2: Structure this information in the form of question and answer pairs (Q&A) for easy integration into a chatbot knowledge base. Ensure each Q&A pair is concise and to the point.
Step 3: Organize the Q&A pairs in a logical order, starting with the most general or introductory information and proceeding to more specific details.

Please study the example below and follow a similar format:

Example:
Input text:
“”"
Artificial Intelligence (AI) is a field of computer science dedicated to creating systems capable of performing tasks that normally require human intelligence. These tasks include learning, reasoning, problem-solving, understanding natural language, and perception. One of the key approaches in AI is machine learning, which involves training algorithms to learn from data.
“”"

Output:
Q1: What is Artificial Intelligence (AI)?
A1: Artificial Intelligence (AI) is a field of computer science dedicated to creating systems capable of performing tasks that normally require human intelligence.

Q2: What tasks are included in Artificial Intelligence?
A2: Tasks include learning, reasoning, problem-solving, understanding natural language, and perception.

Q3: What is one of the key approaches in AI?
A3: One of the key approaches in AI is machine learning, which involves training algorithms to learn from data.

Below is the text to be converted into a knowledge base:
“”"
${text}
“”"

Please follow the steps and example above to generate the required Q&A pairs.
`;
};

module.exports = knowledgePrompt;
