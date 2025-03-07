import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import {RadioButton} from 'react-native-paper';
import {useNavigation, useRoute} from '@react-navigation/native';
import {spacingSizes} from '../common/consts/size';
import Icon from 'react-native-vector-icons/Ionicons';
import CustomStatusBar from '../common/component/Statusbar';
import color from '../common/consts/color';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
export default function EditMainu() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const Navigation = useNavigation<any>();
  const {rid, statuss, avilable, id, update_type, endDate, startDate, days} =
    route.params;
  const [status, setStatus] = useState(statuss);
  const [availability, setAvailability] = useState(avilable);
  const [selectedDays, setSelectedDays] = useState<string[]>(
    days ? days.split(',').filter((day:any) => day !== '00:00') : [], // Filter out "00:00"
  );
  console.log(selectedDays, 'this is days');
  const toggleDay = (day: string) => {
    setSelectedDays(prev => {
      if (prev.includes(day)) {
        return prev.filter(d => d !== day);
      } else {
        return [...prev, day];
      }
    });
  };
  const [startTime, setStartTime] = useState(startDate || '00:00');
  const [endTime, setEndTime] = useState(endDate || '00:00');
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [timePickerType, setTimePickerType] = useState<'start' | 'end'>(
    'start',
  );
  const timeSlots = generateTimeSlots();
  function generateTimeSlots() {
    const times = [];
    let currentHour = 0;
    let currentMinute = 0;

    while (currentHour < 24) {
      const hour = currentHour % 12 === 0 ? 12 : currentHour % 12;
      const period = currentHour < 12 ? 'am' : 'pm';
      const formattedTime = `${hour.toString().padStart(2, '0')}:${
        currentMinute === 0 ? '00' : currentMinute.toString().padStart(2, '0')
      } ${period}`;
      times.push(formattedTime);
      currentMinute += 15;
      if (currentMinute === 60) {
        currentMinute = 0;
        currentHour += 1;
      }
    }
    return times;
  }
  const closeModal = () => {
    setTimePickerVisible(false);
  };
  const handleTimeSelect = (time: string) => {
    if (timePickerType === 'start') {
      setStartTime(time);
    } else {
      setEndTime(time);
    }
    setTimePickerVisible(false);
  };
  const handleUpdate = async () => {
    try {
      // ✅ Validation for "Special Hour" availability
      if (availability === 'Special Hour') {
        if (selectedDays.length === 0) {
          Alert.alert('Validation Error', 'Please select at least one day.');
          return;
        }
        if (startTime === endTime) {
          Alert.alert('Validation Error', 'Start time and end time cannot be the same.');
          return;
        }
      }
  
      // ✅ Construct update data
      const updateData = {
        rid,
        id,
        status,
        available: availability,
        available_days: selectedDays.join(','),
        special_hours_from: startTime,
        special_hours_to: endTime,
        update_type,
        startDate,
        endDate,
      };
  
      console.log(updateData, 'Payload before conditional update');
  
      // ✅ Remove special hours if availability is 'always'
      if (availability.toLowerCase() === 'always') {
        delete updateData.special_hours_from;
        delete updateData.special_hours_to;
      }
  
      console.log(updateData, 'Final Payload after conditional update');
  
      // ✅ Fetch token
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Error', 'User not authenticated. Please log in.');
        return;
      }

      const Api_Token =
      'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';
      const url = 'https://orderingspace.com/api/update-menu';
      const verb = 'POST';
      // ✅ Generate MD5 hash and HMAC signature
      const jsonBody = JSON.stringify(updateData);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));
      console.log('Authorization Header:', `Bearer ${base64Hash}`);
      // ✅ API Call
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apiToken: base64Hash,
          Authorization: `Bearer ${storedToken}`,
        },
        body: jsonBody,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update menu');
      }
      console.log(result, 'API Response');
      Alert.alert('Success', result.message || 'Menu updated successfully');
      Navigation.navigate('BottomTab');
    } catch (error:any) {
      console.error('Error updating menu:', error);
      Alert.alert('Error', error.message || 'Something went wrong, please try again.');
    }
  };
  // Function to handle date changes
  const handleStartTimeChange = (event: any, date: Date | undefined) => {
    if (date) {
      setStartTime(
        date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
      );
    }
    setShowStartTimePicker(false);
  };
  const handleEndTimeChange = (event: any, date: Date | undefined) => {
    if (date) {
      setEndTime(
        date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
      );
    }
    setShowEndTimePicker(false);
  };
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <CustomStatusBar backgroundColor={color.white} />
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => Navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.header}>
          {update_type
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/\b\w/g, char => char.toUpperCase())}{' '}
          {/* Capitalize the first letter of each word */}
        </Text>

        <Text style={styles.header}></Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Status</Text>
        <View style={styles.radioGroup}>
          <RadioButton.Group
            onValueChange={value => setStatus(value)}
            value={status}>
            <View style={styles.radioItem}>
              <RadioButton value="Enabled" />
              <Text style={styles.radioLabel}>Enabled</Text>
            </View>
            <View style={styles.radioItem}>
              <RadioButton value="Disabled" />
              <Text style={styles.radioLabel}>Disabled</Text>
            </View>
          </RadioButton.Group>
        </View>
      </View>

      {/* Availability Section */}
      <View style={styles.section}>
        <Text style={styles.label}>Available</Text>
        <View style={styles.radioGroup}>
          <RadioButton.Group
            onValueChange={value => setAvailability(value)}
            value={availability}>
            <View style={styles.radioItem}>
              <RadioButton value="Always" />
              <Text style={styles.radioLabel}>Always</Text>
            </View>
            <View style={styles.radioItem}>
              <RadioButton value="Special Hour" />
              <Text style={styles.radioLabel}>Special Hours</Text>
            </View>
          </RadioButton.Group>
        </View>

        {/* Special Hours (Only show if "Special Hours" selected) */}
        {availability === 'Special Hour' && (
          <View>
            <View style={styles.daysContainer}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.dayButton,
                    selectedDays.includes(day) && styles.dayButtonSelected, // Apply selected style if day is in selectedDays
                  ]}
                  onPress={() => toggleDay(day)} // Toggle the selected day
                >
                  <Text
                    style={[
                      styles.dayButtonText,
                      selectedDays.includes(day) &&
                        styles.dayButtonTextSelected, // Apply selected text style if day is in selectedDays
                    ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Time Selection */}

            <View style={styles.timeContainer}>
              <TouchableOpacity
                onPress={() => {
                  setTimePickerVisible(true);
                  setTimePickerType('start');
                }}>
                <TextInput
                  style={styles.timeInput}
                  value={startTime}
                  editable={false}
                />
              </TouchableOpacity>
              <Text style={styles.toText}>to</Text>
              <TouchableOpacity
                onPress={() => {
                  setTimePickerVisible(true);
                  setTimePickerType('end');
                }}>
                <TextInput
                  style={styles.timeInput}
                  value={endTime}
                  editable={false}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
          <Text style={styles.buttonText}>Update</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            navigation.goBack();
          }}
          style={styles.cancelButton}>
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      {/* DateTimePicker for Start Time */}

      <Modal visible={timePickerVisible} transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {/* Cross Icon */}
            <TouchableOpacity style={styles.closeIcon} onPress={closeModal}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>

            {/* Time Slots */}
            <FlatList
              data={timeSlots}
              keyExtractor={item => item}
              renderItem={({item}) => (
                <TouchableOpacity
                  onPress={() => handleTimeSelect(item)}
                  style={styles.timeSlot}>
                  <Text style={styles.timeSlotText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  section: {
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  radioGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  radioLabel: {
    fontSize: 14,
    color: '#333',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  dayButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 5,
    marginRight: 10,
    marginBottom: 10,
  },
  dayButtonSelected: {
    backgroundColor: '#007AFF',
  },
  dayButtonText: {
    fontSize: 14,
    color: '#007AFF',
  },
  dayButtonTextSelected: {
    color: '#fff',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    flex: 1,
    marginRight: 10,
  },
  toText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacingSizes.medium,
  },
  updateButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignItems: 'center',
    flex: 1,
  },
  cancelButton: {
    backgroundColor: '#ccc',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignItems: 'center',
    flex: 1,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  backButton: {
    fontSize: 20,
    marginRight: 10,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 20,
    padding: 15,
  },
  closeIcon: {
    alignSelf: 'flex-end',
  },
  closeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  timeSlot: {padding: 10},
  timeSlotText: {fontSize: 16},
});
