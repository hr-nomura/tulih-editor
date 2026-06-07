import type { Plugin, PluginContext } from '../types';

var EMOJIS = '😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕😟🙁😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠💩🤡👹👺👻👽👾🤖💋👋✋👌🤏🤞🤟🤘🤙👈👉👆🖕👍👎✊👊🤛🤜👏🙌👐🤲🤝🙏✍💅👂👃👣👀👅👄'.match(/.{1,2}/g) || [];

var EMOJI_NAMES: Record<string, string> = {
  '😀':'grinning laugh happy','😃':'grinning smile happy','😄':'grinning smile happy','😁':'beaming grin happy',
  '😆':'laughing grinning','🤣':'rolling floor laughing','😂':'tears joy laughing cry',
  '🙂':'slight smile','🙃':'upside down','😉':'winking wink',
  '😊':'blush smile happy','😇':'innocent halo angel',
  '🥰':'love heart smile','😍':'heart eyes love','🤩':'star struck',
  '😘':'kiss blowing heart','😗':'kissing kiss','😚':'kiss closed eyes',
  '😋':'savor tongue yum','😛':'tongue playful','😜':'wink tongue silly','🤪':'crazy wild','😝':'squint tongue',
  '🤑':'money tongue rich',
  '🤗':'hug open hands','🤭':'hand over mouth secret','🤫':'shush quiet silent',
  '🤔':'thinking think','🤐':'zipper mouth secret','🤨':'raised eyebrow suspicious',
  '😐':'neutral straight face','😑':'expressionless blank','😶':'no mouth silent',
  '😏':'smirk smug','😒':'unamified roll','🙄':'eye roll',
  '😬':'grimace awkward','🤥':'lying liar nose',
  '😌':'relieved relief','😔':'pensive sad','😪':'sleepy tired','🤤':'drooling drool','😴':'sleeping sleep zzz',
  '😷':'medical mask sick','🤒':'thermometer sick fever','🤕':'head bandage hurt',
  '🤢':'nauseous sick vomit','🤮':'vomiting sick','🤧':'sneeze sick',
  '🥵':'hot fever sweat','🥶':'cold freeze ice','🥴':'dizzy tipsy',
  '😵':'dizzy confused','🤯':'exploding head mind blown',
  '🤠':'cowboy hat','🥳':'party celebration','🥸':'disguise mask',
  '😎':'sunglasses cool','🤓':'nerd geek glasses','🧐':'monocle detective',
  '😕':'confused unsure','😟':'worried concern','🙁':'slight frown sad',
  '😮':'surprised shock','😯':'hushed surprise','😲':'astonished amazed','😳':'flushed embarrassed',
  '🥺':'pleading puppy eyes',
  '😦':'frown sad','😧':'anguish distressed','😨':'fearful afraid','😰':'anxious sweat worry',
  '😥':'disappointed sad','😢':'cry sad tear','😭':'sobbing cry tears',
  '😱':'scream fear horror','😖':'confounded frustrated','😣':'persevere struggle',
  '😞':'disappointed sad','😓':'downcast sweat','😩':'weary tired','😫':'tired exhausted','🥱':'yawn sleepy',
  '😤':'triumph frustrated steam','😡':'angry rage','😠':'angry mad','🤬':'cursing swear',
  '😈':'devil evil grin','👿':'devil evil angry','💀':'skull death','☠':'skull crossbones danger',
  '💩':'poop poo','🤡':'clown circus','👹':'ogre monster','👺':'goblin monster',
  '👻':'ghost halloween','👽':'alien ufo','👾':'alien monster space','🤖':'robot ai',
  '💋':'kiss lips',
  '👋':'wave hand hello bye','✋':'raised hand stop high five','👌':'ok perfect',
  '🤏':'pinching small little','🤞':'crossed fingers luck','🤟':'love gesture',
  '🤘':'horns rock metal','🤙':'call me phone',
  '👈':'point left','👉':'point right','👆':'point up','🖕':'middle finger fuck',
  '👍':'thumbs up like','👎':'thumbs down dislike',
  '✊':'fist raised power','👊':'fist punch','🤛':'fist left','🤜':'fist right',
  '👏':'clap applause','🙌':'raised hands celebration','👐':'open hands',
  '🤲':'palms together pray','🤝':'handshake deal agree','🙏':'folded hands pray please thank',
  '✍':'writing hand','💅':'nail polish care',
  '👂':'ear listen','👃':'nose smell','👣':'footsteps feet','👀':'eyes look','👅':'tongue taste','👄':'mouth lips'
};

const emoji: Plugin = {
  name: 'emoji',
  order: 60,
  css: '' +
    '.te-emoji-popup {' +
    '  position: absolute; z-index: 3000;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .5rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .4rem; max-width: 290px;' +
    '}' +
    '.te-emoji-popup .te-emoji-search {' +
    '  width: 100%; box-sizing: border-box;' +
    '  padding: .3rem .5rem; margin-bottom: .4rem;' +
    '  border: 1px solid #dee2e6; border-radius: .375rem;' +
    '  font-size: .8rem; outline: none;' +
    '}' +
    '.te-emoji-popup .te-emoji-search:focus {' +
    '  border-color: #86b7fe; box-shadow: 0 0 0 2px rgba(13,110,253,.15);' +
    '}' +
    '.te-emoji-popup .te-emoji-no-result {' +
    '  padding: 1rem; text-align: center; color: #6c757d; font-size: .8rem;' +
    '}' +
    '.te-emoji-popup .te-emoji-grid {' +
    '  display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px;' +
    '  max-height: 220px; overflow-y: auto;' +
    '}' +
    '.te-emoji-popup .te-emoji-grid button {' +
    '  background: none; border: none; font-size: 1.3rem;' +
    '  padding: .25rem; cursor: pointer; border-radius: .25rem; text-align: center;' +
    '}' +
    '.te-emoji-popup .te-emoji-grid button:hover { background: #f0f0f0; }' +
    '.te-emoji-popup .te-emoji-grid button.hidden { display: none; }',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Emoji" data-cmd="emoji"><i class="ti ti-mood-smile"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.emoji) return;

    var popup = document.createElement('div');
    popup.className = 'te-emoji-popup';
    popup.style.display = 'none';
    popup.innerHTML = '<input type="text" class="te-emoji-search" placeholder="Search emoji..." /><div class="te-emoji-grid"></div><div class="te-emoji-no-result" style="display:none">No emoji found</div>';
    var grid = popup.querySelector('.te-emoji-grid') as HTMLElement;
    var search = popup.querySelector('.te-emoji-search') as HTMLInputElement;
    var noResult = popup.querySelector('.te-emoji-no-result') as HTMLElement;

    EMOJIS.forEach(function(emoji){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = emoji;
      btn.setAttribute('data-emoji', emoji);
      btn.title = EMOJI_NAMES[emoji] || '';
      grid.appendChild(btn);
    });
    document.body.appendChild(popup);

    var toolbarBtn = ctx.wrapper.querySelector('[data-cmd="emoji"]') as HTMLElement | null;
    var savedRange: Range | null = null;

    function saveEditorRange(){
      var sel = window.getSelection();
      if(sel && sel.rangeCount > 0) savedRange = sel.getRangeAt(0).cloneRange();
      else savedRange = null;
    }

    function restoreEditorRange(){
      if(!savedRange) return;
      var sel = window.getSelection();
      sel!.removeAllRanges();
      sel!.addRange(savedRange);
    }

    function showPopup(){
      saveEditorRange();
      var rect = toolbarBtn!.getBoundingClientRect();
      popup.style.display = 'block';
      popup.style.visibility = 'hidden';
      var pw = popup.offsetWidth, ph = popup.offsetHeight;
      var sx = window.scrollX, sy = window.scrollY;
      var vw = window.innerWidth, vh = window.innerHeight;

      var left = rect.left + sx;
      if(left + pw > sx + vw - 8) left = sx + vw - pw - 8;
      if(left < sx + 4) left = sx + 4;
      popup.style.left = left + 'px';

      var top = rect.bottom + 4 + sy;
      if(top + ph > sy + vh - 8) top = rect.top - ph - 4 + sy;
      if(top < sy + 4) top = sy + 4;
      popup.style.top = top + 'px';

      popup.style.visibility = '';
      search.value = '';
      grid.querySelectorAll('button').forEach(function(b){ b.classList.remove('hidden'); });
      noResult.style.display = 'none';
      search.focus();
    }

    if(toolbarBtn){
      toolbarBtn.addEventListener('click', function(e: MouseEvent){
        if(popup.style.display !== 'none'){ popup.style.display = 'none'; return; }
        showPopup();
      });
    }

    search.addEventListener('input', function(){
      var q = search.value.trim().toLowerCase();
      var visible = 0;
      grid.querySelectorAll('button').forEach(function(b){
        var name = (EMOJI_NAMES[(b as HTMLButtonElement).textContent!] || '').toLowerCase();
        var match = !q || name.indexOf(q) !== -1;
        b.classList.toggle('hidden', !match);
        if(match) visible++;
      });
      noResult.style.display = visible ? 'none' : 'block';
    });

    search.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key === 'Escape'){ popup.style.display = 'none'; ctx.editor.focus(); }
    });

    popup.addEventListener('mousedown', function(e: MouseEvent){
      var btn = (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('[data-emoji]');
      if(!btn) return;
      e.preventDefault();
      ctx.editor.focus();
      restoreEditorRange();
      document.execCommand('insertHTML', false, (btn as HTMLElement).textContent!);
      popup.style.display = 'none';
    });

    document.addEventListener('click', function(e: MouseEvent){
      if(popup.style.display === 'none') return;
      if(!popup.contains(e.target as Node) && e.target !== toolbarBtn){
        popup.style.display = 'none';
      }
    });
  }
};

export default emoji;
