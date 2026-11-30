// Supplied “The Best Christmas Pageant Ever, Spelling List: Week 15”.
const words = [
  ['pageant', 'A show in which people act out a story, often in costumes.', ['pagent', 'pagant'], 'pag[e]ant', ['a', 'i'], 'Keep the e before ant.', 'The children acted out the story in a pageant.'],
  ['christmas', 'A holiday on December 25 that celebrates the birth of Jesus.', ['chrismas', 'cristmas'], 'chris[t]mas', ['s', 'th'], 'Join Christ and mas. Keep the t before m.', 'We decorated the tree for Christmas.'],
  ['nativity', 'The birth of Jesus, often shown in a scene with figures.', ['nativety', 'nattivity'], 'nativ[i]ty', ['e', 'a'], 'Use i after v in nativity.', 'The class made paper figures for a Nativity scene.'],
  ['manger', 'A box or trough that holds food for farm animals.', ['mangar', 'mainger'], 'man[g]er', ['j', 'gg'], 'Use g before er, even though it sounds like j.', 'The farmer filled the manger with hay.'],
  ['shepherd', 'A person who takes care of sheep.', ['sheperd', 'shephard'], 'shep[h]erd', ['p', 'e'], 'Keep the h after p.', 'The shepherd guided the sheep back into their pen.'],
  ['angel', 'A spiritual being often shown as a messenger with wings.', ['anjel', 'angell'], 'an[g]el', ['j', 'ge'], 'Use g before el, even though it sounds like j.', 'A paper angel stood at the top of the tree.'],
  ['innkeeper', 'A person who runs a small place where travelers can stay overnight.', ['inkeeper', 'innkeper'], 'i[nn]keeper', ['n', 'ne'], 'Join inn and keeper. Use two n letters in inn.', 'The innkeeper showed the travelers to their room.'],
  ['rehearsal', 'A practice session before a performance.', ['rehersal', 'rehearsel'], 'reh[ea]rsal', ['e', 'ee'], 'Keep ea together in rehearse and rehearsal.', 'At rehearsal, everyone practiced their lines.'],
  ['costume', 'Clothes worn to look like a character or another person.', ['costoom', 'costum'], 'cost[u]me', ['oo', 'ew'], 'Use u in the middle and e at the end.', 'Her costume had a long blue cape.'],
  ['audience', 'The people who watch or listen to a performance.', ['audince', 'audiance'], 'audi[e]nce', ['a', 'i'], 'Finish with ence.', 'The audience clapped when the play ended.'],
  ['director', 'The person who guides the actors and decides how a show will be performed.', ['directer', 'direktor'], 'direct[o]r', ['e', 'a'], 'Join direct and or.', 'The director asked the actors to speak a little louder.'],
  ['narrator', 'The person who tells the audience what happens in a story.', ['narator', 'narrater'], 'na[rr]ator', ['r', 'rh'], 'Use two r letters after na.', 'The narrator began the story while the actors waited.'],
  ['congregation', 'A group of people gathered for a religious service.', ['congragation', 'congregasion'], 'congr[e]gation', ['a', 'i'], 'Use e between gr and g.', 'The congregation stood to sing together.'],
  ['bethlehem', 'The town where Jesus was born according to the Nativity story.', ['bethleham', 'betlehem'], 'bet[h]lehem', ['t', 'th'], 'Start with Beth, then add lehem.', 'The story says that Mary and Joseph traveled to Bethlehem.'],
  ['reputation', 'What others generally think about someone or something.', ['repotation', 'reputasion'], 'rep[u]tation', ['o', 'e'], 'Use u after p in reputation.', 'The bakery has a reputation for making delicious rolls.'],
  ['mischief', 'Playful behavior that can cause trouble.', ['mischeif', 'mischeef'], 'misch[ie]f', ['ei', 'ee'], 'Join mis and chief. Put i before e in chief.', 'The puppy got into mischief by hiding our socks.'],
  ['outrageous', 'So extreme or unusual that it shocks people.', ['outragous', 'outragious'], 'outrag[e]ous', ['i', 'a'], 'Keep the e in outrage when you add ous.', 'He made an outrageous claim that his bicycle could fly.'],
  ['astonished', 'Very surprised by something unexpected.', ['astonnished', 'astonisht'], 'astonish[ed]', ['t', 'd'], 'Add ed to astonish.', 'We were astonished when the tiny seed grew taller than the fence.'],
  ['furious', 'Extremely angry.', ['fureous', 'furios'], 'fur[i]ous', ['e', 'y'], 'Use i before ous.', 'She was furious when someone broke her model on purpose.'],
  ['behavior', 'The way a person or animal acts.', ['behavor', 'behavier'], 'behav[io]r', ['o', 'ie'], 'Use io before the final r.', 'The class earned extra reading time for its helpful behavior.'],
  ['miracle', 'An extraordinary event that some people believe was caused by God.', ['miricle', 'miracal'], 'mir[a]cle', ['i', 'e'], 'Use a after r and end with cle.', 'In the story, the villagers believed the sudden healing was a miracle.'],
  ['compassion', 'A feeling of care for someone who is suffering, with a wish to help.', ['compasion', 'compashun'], 'compa[ss]ion', ['s', 'sh'], 'Join com and passion. Keep both s letters.', 'He showed compassion by sitting beside his friend who was upset.'],
  ['welcome', 'To greet someone warmly when they arrive.', ['welcom', 'wellcome'], 'we[l]come', ['ll', 'lc'], 'Use one l and keep the e at the end.', 'We went outside to welcome the new neighbors.'],
  ['glory', 'High praise or honor earned by doing something great.', ['glorey', 'glorry'], 'glo[r]y', ['rr', 'w'], 'Use one r before the final y.', 'The team shared the glory of winning the championship.'],
  ['surprise', 'Something that happens when you do not expect it.', ['suprise', 'surprice'], 'su[r]prise', ['rr', 'p'], 'Keep the first r before p and use s near the end.', 'The note tucked into my lunchbox was a surprise.'],
  ['frankincense', 'A substance from certain trees that gives off a sweet smell when burned.', ['frankinsense', 'frankincence'], 'frankin[c]ense', ['s', 'sc'], 'Join frank and incense. The first c sounds like s.', 'In the Nativity story, one of the gifts was frankincense.', true],
].map(([word, definition, misspellings, pattern, gapDistractors, hint, sentence, bonus = false]) => ({
  word, definition, misspellings, pattern, gapDistractors, hint, sentence, bonus,
}));

words.find(entry => entry.word === 'astonished').meaningDistractors = ['furious', 'outrageous'];
words.find(entry => entry.word === 'surprise').meaningDistractors = ['mischief', 'rehearsal'];

export default {
  id: 'best-christmas-pageant-ever-week-15',
  title: 'Week 15 · The Best Christmas Pageant Ever',
  description: 'Words about the Christmas story, putting on a play, and how people act and feel.',
  words,
};
