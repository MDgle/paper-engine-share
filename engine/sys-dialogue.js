// PAPER ENGINE, sys-dialogue: conversations (engine/dialogue.js) as a system, under People in the Systems menu. The maker writes them with Conversations (craft) and gives one to a person (their Talks).
// The list comes from the world (host.level.talks) or, in the Test environment, from host.talkList; with none, the example (PE.Dialogue.example). Its tests start each conversation.
// PART needs: systems dialogue; is: Conversations
PE.SYS.dialogue = {example: 'The keeper says hello the first time and "Back again" after that, counts your talks, and has an answer that shows only if you carry the Brass key. Turn this on and you start with that conversation and a blank one; talk to the keeper at the Story sign in the Test environment, then give a person a conversation in their settings.', section: 'people', name: 'Conversations', says: 'What people say, with answers to pick', craft: [['Conversations', 'list']], make(host) {
  const D = PE.Dialogue(host);
  return {get tests() { return D.list.map(c => [`Talk: ${c.name}`, () => D.run(c.id, {...host.you, high: 3}, c.name)]); }, remove() {}};
}};
