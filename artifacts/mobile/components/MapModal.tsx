import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Platform,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { StoreResult } from "@/types";

interface MapModalProps {
  visible: boolean;
  onClose: () => void;
  stores: StoreResult[];
  centerLat: number;
  centerLng: number;
}

function buildLeafletHtml(stores: StoreResult[], centerLat: number, centerLng: number): string {
  const storesJson = JSON.stringify(
    stores.map(s => ({
      name: s.storeName,
      lat: s.lat,
      lng: s.lng,
      address: s.address,
      price: s.price,
      currency: s.currency,
      rating: s.rating,
    }))
  );

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:100%;height:100%;background:#1a1a2e;overflow:hidden}
    #map{width:100%;height:100%}
    .leaflet-popup-content-wrapper{border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.3)}
    .leaflet-popup-content{margin:12px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;min-width:180px}
    .popup-name{font-weight:700;font-size:15px;margin-bottom:4px;color:#1a1a2e}
    .popup-addr{font-size:12px;color:#666;line-height:16px}
    .popup-price{font-weight:700;font-size:14px;color:#22c55e;margin-top:6px}
    .marker-icon{background:#22c55e;border:3px solid #fff;border-radius:50%;width:14px;height:14px;box-shadow:0 2px 6px rgba(0,0,0,0.4)}
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    (function(){
      var stores = ${storesJson};
      var map = L.map('map', { zoomControl: true, attributionControl: false });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '© OpenStreetMap'
      }).addTo(map);
      var bounds = [];
      stores.forEach(function(s){
        if(!s.lat||!s.lng)return;
        var icon = L.divIcon({className:'marker-icon',iconSize:[14,14],iconAnchor:[7,7]});
        var m = L.marker([s.lat,s.lng],{icon:icon}).addTo(map);
        m.bindPopup(
          '<div class="popup-name">'+escapeHtml(s.name)+'</div>'+
          (s.address?'<div class="popup-addr">'+escapeHtml(s.address)+'</div>':'')+
          (s.price?'<div class="popup-price">'+(s.currency||'$')+Number(s.price).toLocaleString()+'</div>':'')
        );
        bounds.push([s.lat,s.lng]);
      });
      if(bounds.length>0){
        map.fitBounds(bounds,{padding:[50,50],maxZoom:16});
      } else {
        map.setView([${centerLat},${centerLng}],12);
      }
      function escapeHtml(t){if(!t)return'';return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
    })();
  </script>
</body>
</html>`;
}

export function MapModal({ visible, onClose, stores, centerLat, centerLng }: MapModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [loadError, setLoadError] = React.useState(false);

  const hasStores = stores.length > 0;
  const html = React.useMemo(() => buildLeafletHtml(stores, centerLat, centerLng), [stores, centerLat, centerLng]);

  function handleOpenInOSM() {
    if (!hasStores) {
      Linking.openURL(`https://www.openstreetmap.org/#map=13/${centerLat}/${centerLng}`);
      return;
    }
    if (stores.length === 1) {
      const s = stores[0];
      if (s.lat && s.lng) {
        Linking.openURL(`https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lng}#map=16/${s.lat}/${s.lng}`);
        return;
      }
    }
    const markers = stores.map(s => s.lat && s.lng ? `mlat0=${s.lat}&mlon0=${s.lng}` : "").filter(Boolean).join("&");
    Linking.openURL(`https://www.openstreetmap.org/?${markers}#map=13/${centerLat}/${centerLng}`);
  }

  function renderMap() {
    if (loadError) {
      return (
        <View style={styles.errorContainer}>
          <Ionicons name="map-outline" size={48} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>Map could not be loaded</Text>
          <Pressable onPress={handleOpenInOSM} style={[styles.osmBtn, { borderColor: colors.glassBorder }]}>
            <Ionicons name="open-outline" size={15} color={colors.primary} />
            <Text style={[styles.osmBtnText, { color: colors.primary }]}>View on OpenStreetMap</Text>
          </Pressable>
        </View>
      );
    }

    if (isWeb) {
      return (
        <iframe
          srcDoc={html}
          style={{ flex: 1, border: "none", width: "100%" }}
          title="Store locations"
          onError={() => setLoadError(true)}
        />
      );
    }

    const WebView = require("react-native-webview").WebView;
    return (
      <WebView
        source={{ html }}
        style={{ flex: 1, backgroundColor: "#1a1a2e" }}
        scrollEnabled={false}
        javaScriptEnabled={true}
        onError={() => setLoadError(true)}
      />
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {hasStores ? `${stores.length} store${stores.length > 1 ? "s" : ""}` : "Map"}
            </Text>
            {hasStores && (
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]} numberOfLines={1}>
                {stores.map(s => s.storeName).join(", ")}
              </Text>
            )}
          </View>
          <View style={styles.headerRight}>
            <Pressable onPress={handleOpenInOSM} style={[styles.osmBtn, { borderColor: colors.glassBorder }]}>
              <Ionicons name="open-outline" size={14} color={colors.primary} />
              <Text style={[styles.osmBtnText, { color: colors.primary }]}>OSM</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
              <Ionicons name="close-circle" size={28} color={colors.foreground} />
            </Pressable>
          </View>
        </View>
        {renderMap()}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 17, fontWeight: "700" },
  subtitle: { fontSize: 11, marginTop: 2, maxWidth: 200 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  osmBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  osmBtnText: { fontSize: 12, fontWeight: "600" },
  closeBtn: { padding: 2 },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 32,
  },
  errorText: { fontSize: 15, textAlign: "center" },
});
