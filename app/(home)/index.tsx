import { useUser } from '@clerk/clerk-expo'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View, Button, Alert, TouchableOpacity, Platform } from 'react-native'
import DateTimePicker from '@react-native-community/datetimepicker'
import * as Notifications from 'expo-notifications'

import { SignOutButton } from '../../components/SignOutButton'

export default function Home() {
  const { user } = useUser()
  const [notificationHistory, setNotificationHistory] = useState<any[]>([])
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [selectedTime, setSelectedTime] = useState(new Date())
  const [intervalMinutes, setIntervalMinutes] = useState(120) // Padrão: 2 horas

  useEffect(() => {
    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para mostrar lembretes!')
      }
    }

    requestPermissions()

    const subscription = Notifications.addNotificationReceivedListener(notification => {
      setNotificationHistory(prev => [...prev, {
        id: Date.now().toString(),
        title: notification.request.content.title,
        body: notification.request.content.body,
        time: new Date().toLocaleTimeString()
      }])
    })

    return () => subscription.remove()
  }, [])

  const calculateSecondsFromTime = (time: Date) => {
    const now = new Date()
    const selected = new Date(time)
    
    selected.setDate(now.getDate())
    selected.setMonth(now.getMonth())
    selected.setFullYear(now.getFullYear())
    
    if (selected <= now) {
      selected.setDate(selected.getDate() + 1)
    }
    
    return Math.floor((selected.getTime() - now.getTime()) / 1000)
  }

  const scheduleCustomNotification = async () => {
    try {
      const seconds = calculateSecondsFromTime(selectedTime)
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Hora de Beber Água!',
          body: 'Não se esqueça de se hidratar!',
          sound: true,
        },
        trigger: {
          seconds: seconds
        } as any
      })
      
      Alert.alert('Sucesso!', `Lembrete agendado para ${selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
    } catch (error) {
      console.error('Erro:', error)
      Alert.alert('Erro', 'Não foi possível agendar a notificação')
    }
  }

  const scheduleRecurringNotification = async () => {
    try {
      const seconds = intervalMinutes * 60
      
      await Notifications.scheduleNotificationAsync({
        content: { 
          title: '💧 Hora da Água!', 
          body: 'Mantenha-se hidratado! 💦', 
          sound: true 
        },
        trigger: {
          seconds: seconds,
          repeats: true,
        } as any,
      })
      
      Alert.alert('Sucesso!', `Lembretes recorrentes ativados a cada ${intervalMinutes} minutos`)
    } catch (error) {
      console.error('Erro:', error)
      Alert.alert('Erro', 'Não foi possível agendar notificação recorrente')
    }
  }

  const scheduleTestNotification = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Hora de Beber Água!',
          body: 'Não se esqueça de se hidratar!',
          sound: true,
        },
        trigger: {
          seconds: 5
        } as any
      })
      Alert.alert('Sucesso!', 'Notificação de teste agendada para 5 segundos')
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível agendar a notificação')
    }
  }

  const cancelAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync()
    Alert.alert('Cancelado', 'Todos os lembretes foram cancelados')
  }

  const onTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(false)
    if (selectedDate) {
      setSelectedTime(selectedDate)
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>App de Hidratação</Text>
          <Text style={styles.email}>Olá, {user?.firstName || 'Usuário'}!</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Teste Rápido</Text>
          <View style={styles.buttonContainer}>
            <Button title="Teste (5 segundos)" onPress={scheduleTestNotification} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lembrete Único</Text>
          <Text style={styles.label}>Escolha o horário:</Text>
          
          <TouchableOpacity 
            style={styles.timePickerButton}
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={styles.timePickerText}>
              {selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </TouchableOpacity>

          {showTimePicker && (
            <DateTimePicker
              value={selectedTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onTimeChange}
            />
          )}

          <View style={styles.buttonContainer}>
            <Button 
              title={`Agendar para ${selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
              onPress={scheduleCustomNotification} 
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lembretes Recorrentes</Text>
          <Text style={styles.label}>Intervalo em minutos:</Text>
          
          <View style={styles.intervalContainer}>
            <TouchableOpacity 
              style={styles.intervalButton}
              onPress={() => setIntervalMinutes(30)}
            >
              <Text style={intervalMinutes === 30 ? styles.intervalButtonActive : styles.intervalButtonText}>
                30 min
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.intervalButton}
              onPress={() => setIntervalMinutes(60)}
            >
              <Text style={intervalMinutes === 60 ? styles.intervalButtonActive : styles.intervalButtonText}>
                1 hora
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.intervalButton}
              onPress={() => setIntervalMinutes(120)}
            >
              <Text style={intervalMinutes === 120 ? styles.intervalButtonActive : styles.intervalButtonText}>
                2 horas
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonContainer}>
            <Button 
              title={`Ativar a cada ${intervalMinutes} minutos`}
              onPress={scheduleRecurringNotification} 
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Gerenciar</Text>
          <View style={styles.buttonContainer}>
            <Button title="Cancelar Todos Lembretes" onPress={cancelAllNotifications} color="#ff4444" />
          </View>
        </View>

        <View style={styles.historyCard}>
          <Text style={styles.historyTitle}>Histórico de Lembretes</Text>
          {notificationHistory.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum lembrete recebido ainda</Text>
          ) : (
            notificationHistory.slice(-5).map((item) => (
              <View key={item.id} style={styles.notificationItem}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                <Text style={styles.notificationBody}>{item.body}</Text>
                <Text style={styles.notificationTime}>{item.time}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f8ff',
  },
  content: {
    padding: 16,
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0066cc',
    marginBottom: 8,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  timePickerButton: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#0066cc',
    alignItems: 'center',
    marginBottom: 12,
  },
  timePickerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0066cc',
  },
  intervalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  intervalButton: {
    flex: 1,
    backgroundColor: '#f0f8ff',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  intervalButtonText: {
    fontSize: 14,
    color: '#0066cc',
    fontWeight: '500',
  },
  intervalButtonActive: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '600',
  },
  buttonContainer: {
    marginVertical: 4,
  },
  historyCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  notificationItem: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0066cc',
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  notificationBody: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  notificationTime: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
})