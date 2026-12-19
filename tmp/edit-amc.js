const fs = require('fs');
const p = 'E:/ZBESolarMarketplace/src/views/screens/Vendor/MyProjects/VendorAMCProjectDetailsScreen.tsx';
let s = fs.readFileSync(p, 'utf8');

function rep(oldStr, newStr) {
  if (!s.includes(oldStr)) {
    console.error('MISS:', JSON.stringify(oldStr.slice(0, 80)));
    process.exit(1);
  }
  s = s.replace(oldStr, newStr);
}

rep(
`            <View style={styles.chipPill}>
              <Text style={styles.chipPillText}>
                Total Visit per Year: <Text style={styles.chipBold}>6</Text>
              </Text>
            </View>
            <View style={styles.chipPill}>
              <Text style={styles.chipPillText}>
                Coverage: <Text style={styles.chipBold}>AC, Deep Cleaning, Filters</Text>
              </Text>
            </View>`,
`            <View style={styles.chipRowInline}>
              <View style={styles.chipPill}>
                <Text style={styles.chipPillText}>
                  Total Visit per Year: <Text style={styles.chipBold}>6</Text>
                </Text>
              </View>
              <View style={[styles.chipPill, styles.chipPillFlex]}>
                <Text style={styles.chipPillText}>
                  Coverage: <Text style={styles.chipBold}>AC, Deep Cleaning, Filters</Text>
                </Text>
              </View>
            </View>`
);

rep(
`  chipPill: {
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },`,
`  chipRowInline: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
    width: '100%',
  },
  chipPill: {
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  chipPillFlex: {
    flexShrink: 1,
    flexGrow: 1,
    flexBasis: 0,
  },`
);

rep(
`                <Pressable
                  onPress={() => {
                    if (item.id === 'v-1' && !item.completed && onScheduleVisit) {
                      onScheduleVisit();
                    } else if (item.id === 'v-2' && onUpdateVisitStatus) {
                      onUpdateVisitStatus();
                    } else {
                      toggleVisit(item.id);
                    }
                  }}
                  style={styles.visitItem}
                >`,
`                <Pressable
                  onPress={() => {
                    // A visit can only be opened once every visit before it is completed.
                    const isUnlocked = visits
                      .slice(0, index)
                      .every((v) => v.completed);
                    if (!isUnlocked) {
                      return;
                    }
                    if (item.id === 'v-1' && !item.completed && onScheduleVisit) {
                      onScheduleVisit();
                    } else if (item.id === 'v-2' && onUpdateVisitStatus) {
                      onUpdateVisitStatus();
                    } else {
                      toggleVisit(item.id);
                    }
                  }}
                  style={styles.visitItem}
                >`
);

fs.writeFileSync(p, s);
console.log('done');
