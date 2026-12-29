import { hands, type Page } from '../../read/model.ts'
import { shell } from '../../run/model.ts'

export default {
  2257: [
    hands(
      'Look behind the name',
      'A script tries to locate a program to run. Change the name and compare the two answers. A built-in can have a name without an executable path.',
      shell(
        `# Check how Bash would run it.
tool=cd
type "$tool"
command -v "$tool"`,
        'Look up `grep` instead of `cd`. The second line now gives an executable path.',
        'tool=cd ~> tool=grep',
        '/\\/grep$/',
      ),
    ),
    hands(
      'Count the arguments you actually sent',
      'The brackets belong to the format string. Each pair marks one argument. Try a name with two spaces, then surround the expansion with double quotes.',
      shell(
        `# Repeat the format once per argument.
file="June sales.txt"
printf '[%s]\\n' $file`,
        'Pass the file name as one argument by quoting `$file`.',
        '\' $file ~> \' "$file"',
        '[June sales.txt]',
      ),
    ),
  ],
  2258: [
    hands(
      'A second name or a snapshot?',
      'A menu has a morning price. Make a copy, edit the menu and read both. Next, try sharing the original file instead. Which price reaches the counter?',
      shell(
        `echo 12 > menu
cp menu counter
# This edits the contents in place.
echo 15 > menu
cat menu counter`,
        'Replace `cp` with `ln` so the counter sees the edit to the same file.',
        'cp menu ~> ln menu',
        '15\n15',
      ),
    ),
    hands(
      'Swap the release',
      'Keep the old release available for a rollback. A new file will take over the name `live`. Change which kind of link the reader uses and compare the output.',
      shell(
        `echo old > live
ln live reader
# Replace the directory entry.
echo new > staged
mv staged live
cat reader`,
        'Make `reader` a symbolic link with `ln -s` so it follows the replacement.',
        'ln live ~> ln -s live',
        '/^new$/',
      ),
    ),
  ],
  2259: [
    hands(
      'How far down should the search go?',
      'One recent log sits in `logs`. An archived log sits one level deeper. Keep the name test fixed and change just the depth limit.',
      shell(
        `# Depth zero is the starting folder.
find logs -maxdepth 1 -type f -name '*.log' | sort`,
        'Allow two levels so the archive appears too.',
        '-maxdepth 1 ~> -maxdepth 2',
        'logs/old/june.log',
        'logs/today.log=current\nlogs/old/june.log=past\nlogs/old/notes=ignore',
      ),
    ),
    hands(
      'A space in the receipt name',
      'Read the contents of selected receipts. The search hands each complete path to `cat` as a separate argument. Even `May sale.txt` stays intact.',
      shell(
        `# Only matching regular files reach cat.
find bills -type f -name 'June*' -exec cat {} + | sort`,
        'Select all `*.txt` receipts and leave the draft out.',
        'June* ~> *.txt',
        '/^(?![^]*draft)paid 12\npaid 17$/',
        'bills/May sale.txt=paid 12\nbills/June.txt=paid 17\nbills/May.tmp=draft',
      ),
    ),
  ],
  2260: [
    hands(
      'A dot that matched too much',
      'The deployment log contains both `v1.2` and `v1x2`. A dot in a regular expression can stand for either character. Compare the counts before and after switching to fixed text.',
      shell(
        `# Count matching lines.
grep -c 'v1.2' releases`,
        'Add `-F` to count only the literal release string.',
        '-c ~> -Fc',
        '/^2$/',
        'releases=v1.2\\nv1x2\\nv1.2',
      ),
    ),
    hands(
      'Three warnings, two lines',
      'A warning can repeat within one line. Change what the first stage prints while leaving the counting stage alone. Remove the pipe to inspect the intermediate result.',
      shell(
        `# Start by counting matching lines.
grep WARN events | wc -l`,
        'Print each matching part with `-o` before counting.',
        'grep WARN ~> grep -o WARN',
        '/^\\s*3$/',
        'events=WARN WARN\\nOK\\nWARN',
      ),
    ),
  ],
  2261: [
    hands(
      'Rank the numbers, not the spelling',
      'Use the duration in column two as the key. Text order puts 9 ahead of 120 in reverse order. Try a numeric comparison, then change which field controls the ranking.',
      shell(
        `# The comma in 2,2 ends the key at field two.
sort -k2,2r times | head -n 1`,
        'Add `n` to the key options so the slowest task wins.',
        '2,2r ~> 2,2nr',
        'pack 120',
        'times=pack 120\\nfetch 9\\ncheck 30',
      ),
    ),
    hands(
      'Only the repeat visitors',
      'A second visit can come hours later. Inspect the middle of this pipeline by removing the last command. Bring identical names together to reveal who came back.',
      shell(
        `# Each line is one visit.
cat visits | uniq -d`,
        'Replace `cat` with `sort` to group all visits before keeping repeated names.',
        'cat visits ~> sort visits',
        'Ada\nBo',
        'visits=Ada\\nBo\\nBo\\nKai\\nAda',
      ),
    ),
  ],
  2262: [
    hands(
      'When the spacing is uneven',
      'The display pads names with different numbers of spaces. Compare a literal separator with the default field splitting in `awk`. Try printing the final field with `$NF` too.',
      shell(
        `# Inspect the quantity column.
cut -d' ' -f2 stock`,
        'Use `awk` to print field two on both lines, regardless of spacing.',
        "cut -d' ' -f2 ~> awk '{print $2}'",
        '12\n7',
        'stock=tea    12 green\\nrice 7 white',
      ),
    ),
    hands(
      'Keep a running value',
      'Each row holds an item, the quantity sold and the price in dollars per item. The current report counts items. Make its accumulator measure dollars instead.',
      shell(
        `# END runs once, after the final row.
awk -F, '{total += $2} END {print total}' sales`,
        'Multiply the quantity by field three before adding it.',
        '$2} ~> $2 * $3}',
        '/^29$/',
        'sales=tea,3,5\\nrice,2,7',
      ),
    ),
  ],
  2263: [
    hands(
      'Save a copy halfway through',
      'Two batches arrive. The dashboard needs only the newest count, but the audit file should keep both batches. See which stream reaches `wc` and which lines stay on disk.',
      shell(
        `echo morning > audit
# Save a copy on the way to the counter.
echo evening | tee audit | wc -l
cat audit`,
        'Use `tee -a` so the file also keeps the morning entry.',
        'tee audit ~> tee -a audit',
        'morning\nevening',
      ),
    ),
    hands(
      'Catch a hidden failure',
      'The file contains only successful requests. The search finds no failure lines. The counter still runs successfully on empty input. Compare the pipeline status under two Bash policies.',
      shell(
        `# +o turns an option off in Bash.
set +o pipefail
grep FAIL events | wc -l
echo "status $?"`,
        'Change `+o` to `-o` so an earlier nonzero status survives the pipe.',
        'set +o ~> set -o',
        'status 1',
        'events=OK\\nOK',
      ),
    ),
  ],
  2264: [
    hands(
      'Look before you unpack',
      'A shop needs both its order list and its prices. Inspect the table of contents of a small compressed archive. The file extension alone tells you nothing about which paths went in.',
      shell(
        `# Create a package, then list its members.
tar -czf shop.tgz shop/orders
tar -tzf shop.tgz`,
        'Archive the whole `shop` folder to include prices too.',
        'shop/orders ~> shop',
        'shop/prices',
        'shop/orders=tea\nshop/prices=5',
      ),
    ),
    hands(
      'Rehearse a recovery',
      'The backup should include the second order. Compare a recovered copy with the live file. Restore into a fresh folder and use the comparison status to explain a missing order.',
      shell(
        `echo tea > orders
tar -czf shop.tgz orders
echo rice >> orders

# Keep the live file intact.
mkdir check
tar -xzf shop.tgz -C check
diff check/orders orders
echo "comparison $?"`,
        'Move the archive step below the second order to capture both lines.',
        'tar -czf shop.tgz orders\\necho rice >> orders ~> echo rice >> orders\\ntar -czf shop.tgz orders',
        'comparison 0',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
