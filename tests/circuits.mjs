// Independent player builds. Each row lists gates in placement order, then LED sources.
export const designs = [
  [[],['A']],
  [['AND A B'],['G1']],
  [['OR A B'],['G1']],
  [['NOT A'],['G1']],
  [['NAND A B','NOR A B'],['G1','G2']],
  [['XOR A B'],['G1']],
  [[],['A']],
  [['XOR A B','AND A B'],['G1','G2']],
  [['XOR A B','AND A B','XOR G1 Cin','AND G1 Cin','OR G2 G4'],['G3','G5']],
  [['AND A B','AND G1 E','XOR A B'],['G2','G3']]
]
