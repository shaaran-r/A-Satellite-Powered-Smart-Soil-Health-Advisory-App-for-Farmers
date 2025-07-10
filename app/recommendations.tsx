import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Globe, Bot } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { useWeather } from '@/contexts/weatherContext';
import { apiService } from '@/services/api';

// Message type for chat
interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

// Helper to format bot response
function formatBotResponse(text: string) {
  // Remove leading/trailing whitespace
  let cleaned = text.trim();
  // Remove 'Step 1:' and 'Step 2:' etc.
  cleaned = cleaned.replace(/Step \d+:/g, '');
  // Remove stars used for bullets and bold
  cleaned = cleaned.replace(/\*\*/g, '');
  // Replace numbered bullets with bold
  cleaned = cleaned.replace(/^(\d+)\./gm, (_, n) => `\n\n${n}. `);
  // Replace dashes with bullets
  cleaned = cleaned.replace(/^\s*-\s+/gm, '\n• ');
  // Replace double newlines with paragraph breaks
  cleaned = cleaned.replace(/\n{2,}/g, '\n\n');
  // Bold lines that end with a colon (as section headers)
  cleaned = cleaned.replace(/(^|\n)([A-Za-z ]+):/g, (m, p1, p2) => `\n@@BOLD@@${p2}:@@END@@`);
  // Bold Ram bhai
  cleaned = cleaned.replace(/(Ram bhai)/g, '@@BOLD@@$1@@END@@');
  // Remove extra newlines at start
  cleaned = cleaned.replace(/^\n+/, '');
  // Split by @@BOLD@@ and @@END@@ to render bold
  const parts = cleaned.split(/(@@BOLD@@|@@END@@)/g);
  let bold = false;
  return parts.map((part, i) => {
    if (part === '@@BOLD@@') { bold = true; return null; }
    if (part === '@@END@@') { bold = false; return null; }
    if (part === '\n') return '\n';
    return (
      <Text key={i} style={bold ? { fontWeight: 'bold', color: '#166534' } : {}}>
        {part}
      </Text>
    );
  });
}

export default function AgriAssistantPage() {
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([{
    id: 1,
    text: 'How can I help you today?',
    sender: 'bot',
    timestamp: new Date(),
  }]);
  const [isTyping, setIsTyping] = useState(false);
  const [loadingDots, setLoadingDots] = useState('.');
  const messagesEndRef = useRef<ScrollView>(null);

  // Animate loading dots when isTyping
  useEffect(() => {
    if (!isTyping) return;
    setLoadingDots('.');
    const interval = setInterval(() => {
      setLoadingDots(prev => (prev.length >= 3 ? '.' : prev + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, [isTyping]);

  const suggestedPrompts = [
    'Best fertilizer for rice',
    'Govt schemes',
    'Identify crop diseases',
    'Weather forecast',
    'Tips for organic farming',
  ];

  const scrollToBottom = () => {
    // ScrollView's scrollToEnd method
    messagesEndRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const { user } = useAuth();
  const { detailedForecast } = useWeather();

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const userMessage: Message = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);
    const botMsgId = Date.now() + 1;
    setMessages((prev) => [...prev, { id: botMsgId, text: '', sender: 'bot', timestamp: new Date() }]);
    let accumulated = '';
    try {
      await apiService.recommendStreamText({
        name: user?.name || 'User',
        location: user?.district || user?.taluk_name || 'Unknown',
        soil_type: (user as any)?.soil_type || 'Unknown',
        ndvi: user?.ndvi ?? 0,
        weather_forecast: detailedForecast || 'Unknown',
        question: userMessage.text,
      }, (chunk) => {
        accumulated += chunk;
        setMessages((prev) => prev.map(m => m.id === botMsgId ? { ...m, text: accumulated } : m));
      });
    } catch (e: any) {
      setMessages((prev) => prev.map(m => m.id === botMsgId ? { ...m, text: e.message || 'Sorry, I could not get a recommendation at this time.' } : m));
    } finally {
      setIsTyping(false);
    }
  };

  const handlePromptClick = (prompt: string) => {
    setInputMessage(prompt);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={['#22c55e', '#38f9d7']}
            style={styles.headerGradient}
          />
          <View style={styles.logoRow}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>Ask the Agri-Assistant</Text>
          </View>
          <TouchableOpacity style={styles.globeButton}>
            <Globe size={24} color="#22c55e" />
          </TouchableOpacity>
        </View>

        {/* Chat Area */}
        <ScrollView
          style={styles.chatArea}
          ref={messagesEndRef}
          onContentSizeChange={scrollToBottom}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 10 }}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={msg.sender === 'bot' ? styles.botMsgRow : { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 }}
            >
              {msg.sender === 'bot' ? (
                <>
                  <View style={styles.botAvatar}>
                    <Bot size={28} color="#fff" />
                  </View>
                  <View style={styles.botMsgBubble}>
                    <Text style={styles.botMsgText}>{formatBotResponse(msg.text)}</Text>
                  </View>
                </>
              ) : (
                <View style={[styles.botMsgBubble, { backgroundColor: '#dcfce7', borderColor: '#bbf7d0', alignSelf: 'flex-end' }]}> 
                  <Text style={[styles.botMsgText, { color: '#166534' }]}>{msg.text}</Text>
                </View>
              )}
            </View>
          ))}
          {isTyping && (
            <View style={styles.botMsgRow}>
              <View style={styles.botAvatar}>
                <Bot size={28} color="#fff" />
              </View>
              <View style={styles.botMsgBubble}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ActivityIndicator size="small" color="#166534" style={{ marginRight: 6 }} />
                  <Text style={styles.botMsgText}>
                    <Text style={{fontStyle: 'italic', color: '#166534'}}>Searching</Text>
                    <Text style={{fontWeight: 'bold', color: '#166534'}}>{loadingDots}</Text>
                  </Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Box */}
        <View style={styles.inputSection}>
          <TextInput
            style={styles.input}
            placeholder="Type your question here..."
            placeholderTextColor="#94a3b8"
            value={inputMessage}
            onChangeText={setInputMessage}
            onSubmitEditing={handleSendMessage}
            returnKeyType="send"
            blurOnSubmit={false}
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>

        {/* Suggested Prompts */}
        <View style={styles.suggestedSection}>
          <Text style={styles.suggestedTitle}>Suggested Prompts:</Text>
          <FlatList
            data={suggestedPrompts}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            contentContainerStyle={{ gap: 10 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.promptChip} onPress={() => handlePromptClick(item)}>
                <Text style={styles.promptText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', // soft light background
    paddingTop: 40,
    paddingHorizontal: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#22c55e', // green
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerGradient: {
    display: 'none', // not used
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#22c55e',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  globeButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 6,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  chatArea: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 32,
    backgroundColor: 'transparent',
  },
  botMsgRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  botAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  botMsgBubble: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    maxWidth: '80%',
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  botMsgText: {
    color: '#14532d',
    fontSize: 16,
    fontWeight: '500',
  },
  inputSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f4ea',
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#14532d',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: 'transparent',
  },
  sendButton: {
    backgroundColor: '#22c55e',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 18,
    marginLeft: 8,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.10,
    shadowRadius: 2,
    elevation: 2,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  suggestedSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: 'transparent',
  },
  suggestedTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#14532d',
    marginBottom: 8,
  },
  promptChip: {
    backgroundColor: '#d1fae5',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  promptText: {
    color: '#14532d',
    fontWeight: '500',
    fontSize: 14,
  },
});
