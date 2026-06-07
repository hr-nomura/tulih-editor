import type { Plugin, PluginContext } from '../types';
import * as H from '../core/helpers';

var EMOJIS = '😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕😟🙁😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠💩🤡👹👺👻👽👾🤖'.match(/.{1,2}/g) || [];

var EMOJI_NAMES: Record<string, string> = {
  '😀':'grinning laugh happy','😃':'grinning smile','😄':'smile happy','😁':'beaming grin','😆':'laughing grinning',
  '🤣':'rolling floor laugh','😂':'tears joy cry',
  '🙂':'slight smile','🙃':'upside down','😉':'winking wink','😊':'blush smile','😇':'innocent angel',
  '🥰':'love heart','😍':'heart eyes','🤩':'star struck','😘':'kiss blowing','😗':'kissing','😚':'kiss closed',
  '😋':'savor yum','😛':'tongue','😜':'wink tongue silly','🤪':'crazy wild','😝':'squint tongue',
  '🤑':'money tongue','🤗':'hug','🤭':'hand over mouth secret','🤫':'shush quiet silent',
  '🤔':'thinking think','🤐':'zipper mouth secret','🤨':'raised eyebrow suspicious',
  '😐':'neutral straight','😑':'expressionless blank','😶':'no mouth silent',
  '😏':'smirk smug','😒':'unamified','🙄':'eye roll',
  '😬':'grimace awkward','🤥':'lying liar nose',
  '😌':'relieved','😔':'pensive sad','😪':'sleepy tired','🤤':'drooling','😴':'sleeping zzz',
  '😷':'mask sick','🤒':'fever','🤕':'hurt bandage','🤢':'nauseous sick','🤮':'vomiting','🤧':'sneeze',
  '🥵':'hot sweat','🥶':'cold freeze','🥴':'dizzy','😵':'dizzy confused','🤯':'mind blown exploding',
  '🤠':'cowboy','🥳':'party celebration','🥸':'disguise','😎':'sunglasses cool','🤓':'nerd geek','🧐':'monocle',
  '😕':'confused','😟':'worried','🙁':'frown sad','😮':'surprised shock','😯':'hushed','😲':'astonished',
  '😳':'flushed embarrassed','🥺':'pleading puppy eyes',
  '😦':'frown','😧':'anguish','😨':'fearful afraid','😰':'anxious worry','😥':'disappointed',
  '😢':'cry sad tear','😭':'sobbing cry','😱':'scream horror','😖':'confounded','😣':'struggle',
  '😞':'disappointed','😓':'sweat','😩':'weary','😫':'tired exhausted','🥱':'yawn sleepy',
  '😤':'frustrated','😡':'angry rage','😠':'angry mad','🤬':'cursing swear',
  '😈':'devil evil grin','👿':'devil evil angry','💀':'skull death','☠':'skull crossbones danger',
  '💩':'poop','🤡':'clown','👹':'ogre monster','👺':'goblin',
  '👻':'ghost halloween','👽':'alien ufo','👾':'alien monster','🤖':'robot',
  '💋':'kiss lips',
  '👋':'wave hello bye','✋':'raised hand stop','👌':'ok perfect',
  '🤏':'pinching small','🤞':'crossed fingers luck','🤟':'love gesture','🤘':'horns rock','🤙':'call me',
  '👈':'point left','👉':'point right','👆':'point up','🖕':'middle finger',
  '👍':'thumbs up like','👎':'thumbs down dislike',
  '✊':'fist raised power','👊':'fist punch','🤛':'fist left','🤜':'fist right',
  '👏':'clap applause','🙌':'celebration','👐':'open hands','🤲':'palms together pray',
  '🤝':'handshake deal','🙏':'pray please thank',
  '✍':'writing','💅':'nail polish',
  '👂':'ear listen','👃':'nose smell','👣':'footsteps','👀':'eyes','👅':'tongue','👄':'mouth lips'
};

const emojiAutocomplete: Plugin = {
  name: 'emojiAutocomplete',
  order: 6,
  css: '' +
    '.te-emoji-ac {' +
    '  position: fixed; z-index: 9999;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .25rem; display: none;' +
    '  max-height: 160px; overflow-y: auto;' +
    '  min-width: 120px;' +
    '}' +
    '.te-emoji-ac-item {' +
    '  display: flex; align-items: center; gap: 6px;' +
    '  padding: 4px 8px; cursor: pointer;' +
    '  border-radius: .25rem; font-size: 1rem;' +
    '}' +
    '.te-emoji-ac-item:hover, .te-emoji-ac-item.active {' +
    '  background: #e7f1ff;' +
    '}',
  init(ctx: PluginContext): void {
    if(ctx.features.emojiAutocomplete === false) return;
    var editor = ctx.editor;

    var popup = document.createElement('div');
    popup.className = 'te-emoji-ac';
    document.body.appendChild(popup);

    var query = '';
    var activeIdx = 0;
    var items: Element[] = [];

    function buildItems(filter: string){
      filter = filter || '';
      popup.innerHTML = '';
      items = [];
      activeIdx = 0;
      var f = filter.toLowerCase();
      EMOJIS.forEach(function(e){
        var name = (EMOJI_NAMES[e] || '').toLowerCase();
        if(f && name.indexOf(f) === -1) return;
        var div = document.createElement('div');
        div.className = 'te-emoji-ac-item';
        div.textContent = e;
        div.setAttribute('data-emoji', e);
        popup.appendChild(div);
      });
      items = Array.prototype.slice.call(popup.children);
      if(items.length === 0){ popup.style.display = 'none'; return; }
      items[0].classList.add('active');
      popup.style.display = 'block';
      position();
    }

    function position(){
      var sel = window.getSelection();
      if(!sel || !sel.rangeCount) return;
      var r = sel.getRangeAt(0);
      var rect = r.getBoundingClientRect();
      popup.style.left = Math.max(4, rect.left) + 'px';
      popup.style.top = (rect.bottom + 4) + 'px';
      var pr = popup.getBoundingClientRect();
      if(pr.right > window.innerWidth - 4){
        popup.style.left = (window.innerWidth - pr.width - 4) + 'px';
      }
      if(pr.bottom > window.innerHeight - 4){
        popup.style.top = (rect.top - pr.height - 4) + 'px';
      }
    }

    function insertEmoji(emoji: string){
      editor.focus();
      var sel = window.getSelection();
      if(sel && sel.rangeCount > 0 && query){
        var range = sel.getRangeAt(0);
        var len = query.length + 1;
        if(range.startOffset >= len && range.startContainer.nodeType === 3){
          range.setStart(range.startContainer, range.startOffset - len);
          range.deleteContents();
        }
      }
      document.execCommand('insertText', false, emoji);
      popup.style.display = 'none';
      query = '';
    }

    function move(dir: number){
      if(items.length === 0) return;
      items[activeIdx].classList.remove('active');
      activeIdx = (activeIdx + dir + items.length) % items.length;
      items[activeIdx].classList.add('active');
      (items[activeIdx] as HTMLElement).scrollIntoView({ block: 'nearest' });
    }

    editor.addEventListener('keydown', function(e: KeyboardEvent){
      if(popup.style.display === 'none') return;
      if(e.key === 'ArrowDown'){ e.preventDefault(); move(1); return; }
      if(e.key === 'ArrowUp'){ e.preventDefault(); move(-1); return; }
      if(e.key === 'Enter' || e.key === 'Tab'){
        e.preventDefault();
        var active = popup.querySelector('.active');
        if(active){
          var emoji = active.getAttribute('data-emoji');
          if(emoji) insertEmoji(emoji);
        }
        return;
      }
      if(e.key === 'Escape'){ popup.style.display = 'none'; query = ''; return; }
    });

    editor.addEventListener('input', function(){
      var sel = window.getSelection();
      if(!sel || !sel.rangeCount || !sel.anchorNode) return;
      var node = sel.anchorNode;
      var text = node.textContent || '';
      var offset = sel.anchorOffset;
      var before = text.slice(0, offset);
      var colon = before.lastIndexOf(':');
      if(colon !== -1 && before.indexOf(' ', colon) === -1 && colon !== offset - 1){
        query = before.slice(colon + 1);
        if(query.indexOf(':') !== -1){ popup.style.display = 'none'; return; }
        buildItems(query);
      } else if(colon !== -1 && colon === offset - 1){
        query = '';
        buildItems('');
      } else {
        popup.style.display = 'none';
        query = '';
      }
    });

    popup.addEventListener('mousedown', function(e: MouseEvent){
      var item = (e.target as HTMLElement) && (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('.te-emoji-ac-item');
      if(!item) return;
      e.preventDefault();
      var emoji = (item as HTMLElement).getAttribute('data-emoji');
      if(emoji) insertEmoji(emoji);
    });
  }
};

export default emojiAutocomplete;
