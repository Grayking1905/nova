export const hairstyles = ['short', 'long', 'curly', 'bun', 'ponytail', 'buzz'] as const;
export const outfits = ['crew', 'hoodie', 'blazer', 'overalls', 'dress', 'jacket'] as const;
export const accessories = ['none', 'glasses', 'round-glasses', 'headphones', 'cap', 'beanie'] as const;
export const fabricColors = ['#542975','#ee7723','#286578','#8a70bc','#5c8e75','#a46c65','#648d9f','#b4845d','#3d485e'];
export const hairColors = ['#302332','#70452e','#bb864a','#b8b5ca','#39347c','#da3477'];
export const characterPresets = [
  { label: 'Milo', style: 'short', outfit: 'hoodie', accessory: 'round-glasses', shirt: '#542975', skin: '#e69465', hair: '#39347c' },
  { label: 'Mimi', style: 'curly', outfit: 'crew', accessory: 'headphones', shirt: '#ee7723', skin: '#b96340', hair: '#302332' },
  { label: 'Pip', style: 'bun', outfit: 'jacket', accessory: 'none', shirt: '#286578', skin: '#f29a72', hair: '#da3477' },
  { label: 'Lulu', style: 'long', outfit: 'blazer', accessory: 'glasses', shirt: '#a46c65', skin: '#845538', hair: '#302332' },
  { label: 'Kiko', style: 'buzz', outfit: 'hoodie', accessory: 'headphones', shirt: '#b4845d', skin: '#563a31', hair: '#302332' },
  { label: 'Nori', style: 'ponytail', outfit: 'crew', accessory: 'beanie', shirt: '#6997c6', skin: '#f1c9a6', hair: '#b8b5ca' },
] as const;
