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
} from 'react-native';
import { Globe, Bot } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Message type for chat
interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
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
  const messagesEndRef = useRef<ScrollView>(null);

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

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    if (lowerMessage.includes('corn') || lowerMessage.includes('plant')) {
      return 'The best time to plant corn is typically in late spring when soil temperature reaches 50-55°F (10-13°C). For most regions, this is between April and June. Make sure the danger of frost has passed and soil moisture is adequate.';
    } else if (lowerMessage.includes('fertilizer') || lowerMessage.includes('rice')) {
      return 'For rice cultivation, I recommend using a balanced NPK fertilizer (14-14-14) during planting, followed by urea application during tillering and panicle initiation stages. Organic options include compost and well-decomposed farmyard manure.';
    } else if (lowerMessage.includes('disease') || lowerMessage.includes('identify')) {
      return 'To identify crop diseases, look for symptoms like leaf spots, wilting, discoloration, or unusual growth patterns. Common diseases include blight, rust, and powdery mildew. Please describe the symptoms or upload a photo for specific diagnosis.';
    } else if (lowerMessage.includes('weather') || lowerMessage.includes('forecast')) {
      return 'Current weather conditions show favorable farming weather with moderate temperatures and adequate rainfall expected. I recommend monitoring soil moisture levels and adjusting irrigation accordingly. Check local weather updates for the next 7 days.';
    } else if (lowerMessage.includes('organic') || lowerMessage.includes('tips')) {
      return 'For organic farming: 1) Use compost and green manure, 2) Practice crop rotation, 3) Implement integrated pest management, 4) Maintain soil health with cover crops, 5) Use beneficial insects for natural pest control.';
    } else if (lowerMessage.includes('scheme') || lowerMessage.includes('govt')) {
      return 'Current government schemes include PM-KISAN (income support), Soil Health Card Scheme, Pradhan Mantri Fasal Bima Yojana (crop insurance), and various state-specific subsidies for seeds, fertilizers, and equipment.';
    } else {
      return "I understand you're asking about farming practices. Could you please be more specific about your crop, location, or the particular challenge you're facing? This will help me provide more targeted advice.";
    }
  };

  const handleSendMessage = () => {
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
    setTimeout(() => {
      const botResponse: Message = {
        id: Date.now() + 1,
        text: generateBotResponse(userMessage.text),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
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
                    <Text style={styles.botMsgText}>{msg.text}</Text>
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
                <Text style={styles.botMsgText}>...</Text>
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
