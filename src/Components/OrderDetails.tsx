import React, {useCallback, useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  ToastAndroid,
  Alert,
  Modal,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import color from '../common/consts/color';
import {fontSizes, spacingSizes} from '../common/consts/size';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Heading from '../common/component/Heading';
import Statusbar from '../common/component/Statusbar';
import {WIDTH} from '../common/consts/config';
import CryptoJS from 'crypto-js';
type OrderDetailsType = {
  id: string;
  fname: string;
  email: string;
  phone: string;
  state: string;
  address: string;
  cash_type: string;
  amount: string;
  tax: string;
  discount: string;
  tip: string;
  delivery_charge: string;
  delivery_type: string;
  delivery_delay_radio_type: string;
  items: {
    [key: string]: {
      rowid: string;
      pname: string;
      qty: number;
      price: number;
      total_p: number;
      special_instructions:string;
      name: string;
      options: {[key: string]: string}; // Added options type
    };
  };
};

export default function OrderDetails() {
  const route = useRoute<any>();
  const {orderid} = route.params;
  const [orderDetails, setOrderDetails] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState<any>();
  const [isModalVisible, setModalVisible] = useState<boolean>(false);
  const [isUtensilsChecked, setIsUtensilsChecked] = useState<any>(
    orderDetails?.utensils || false,
  );

  const fetchOrderDetails = async () => {
    try {
      const Api_Token =
        'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        throw new Error('Token not found');
      }
      const url = 'https://orderingspace.com/api/owner-order-view';
      const verb = 'POST';
      const requestBody = {orderid};
      const jsonBody = JSON.stringify(requestBody);
      console.log('📌 JSON Body:', jsonBody);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
      console.log('🔢 MD5 Hash of Body:', md5Body);
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      console.log('🔗 String to Hash:', stringToHash);
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(
        CryptoJS.enc.Utf8.parse(hash),
      );
      console.log('📡 Authorization Header:', `Bearer ${base64Hash}`);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apiToken: base64Hash,
          Authorization: `Bearer ${storedToken}`,
        },
        body: jsonBody,
      });
      const data = await response.json();
      console.log('📦 API Response:', data);

      if (data?.status === 'done') {
        setOrderData(data);
        setOrderDetails(data.result[0]);
      } else {
        throw new Error(data?.message || 'Failed to fetch order details');
      }
    } catch (error: any) {
      ToastAndroid.showWithGravity(
        error.message || 'Network error occurred',
        ToastAndroid.LONG,
        ToastAndroid.CENTER,
      );
    } finally {
      setLoading(false);
    }
  };
  // useEffect(() => {
  //   if (orderDetails?.status === 'Cancelled') {
  //     setModalVisible(true);
  //   }
  // }, [orderDetails]);

  useEffect(() => {
    fetchOrderDetails();
  }, []);
  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={color.black} />
      </View>
    );
  }

  const handleOrderAction = async (actionType: 'Accept' | 'Cancel') => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const Api_Token =
        'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';
      if (!storedToken) {
        ToastAndroid.showWithGravity(
          'User not authenticated. Please log in.',
          ToastAndroid.LONG,
          ToastAndroid.CENTER,
        );
        return;
      }
      const url = 'https://orderingspace.com/api/owner-accept-order';
      const verb = 'POST';
      // ✅ Construct request body
      const requestBody = {
        orderid: orderDetails?.id,
        type: actionType,
      };
      console.log(requestBody, 'Request Body');

      // ✅ Convert body to JSON and generate MD5 hash
      const jsonBody = JSON.stringify(requestBody);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
      console.log(md5Body, 'MD5 Hash');

      // ✅ Construct the string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      console.log(stringToHash, 'String to Hash');

      // ✅ Generate HMAC-SHA256 hash
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(
        CryptoJS.enc.Utf8.parse(hash),
      );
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
      console.log(result, 'API Response');

      if (!response.ok) {
        throw new Error(result.message || 'Failed to perform order action');
      }

      // ✅ Refresh Order Details
      fetchOrderDetails();

      ToastAndroid.showWithGravity(
        result.message || 'Order action completed successfully',
        ToastAndroid.LONG,
        ToastAndroid.CENTER,
      );
    } catch (error: any) {
      console.error('Error performing order action:', error);
      ToastAndroid.showWithGravity(
        error.message || 'Network or server error occurred',
        ToastAndroid.LONG,
        ToastAndroid.CENTER,
      );
    } finally {
      setLoading(false);
    }
  };
  const parsedItems = orderDetails?.items
    ? Object.values(orderDetails.items)
    : [];
    const confirmCancelAction = () => {
      Alert.alert(
        'Cancel Order',
        orderData.cancel_order_popup,
        [
          {
            text: 'Yes',
            onPress: () => {
              setModalVisible(true); // "Yes" click karne ke baad modal open hoga
              handleOrderAction('Cancel');
            },
          },
          {
            text: 'No',
            style: 'cancel',
          },
        ],
        { cancelable: false }
      );
    };
    
  return (
    <View style={styles.container}>
      <Statusbar backgroundColor="#28a745" />
      <Heading
        leftIcon={true}
        title={
          orderDetails?.status === 'Pending'
            ? 'Pending Orders'
            : 'Order Details'
        }
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.paddingContainer}>
          <View style={styles.header}>
            <View
              style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <Text style={styles.headerText}>Order #{orderDetails?.id}</Text>
              <View>
                {orderDetails.delivery_type ? (
                  <>
                    <Text style={styles.label}>
                      {orderDetails.delivery_type}
                    </Text>
                  </>
                ) : null}
                <Text
                  style={[
                    styles.labels,
                    {
                      color:
                        orderDetails.cash_type === 'CASH' ? 'red' : 'green',
                    },
                  ]}>
                  {orderDetails.cash_type}
                </Text>
              </View>
            </View>
            <View style={styles.detailsBox}>
              {orderDetails?.fname ? (
                <>
                  <Text style={{color: color.black, fontWeight: '600'}}>
                    NAME: {orderDetails?.fname}
                  </Text>
                </>
              ) : null}
              {orderDetails?.email ? (
                <>
                  <Text style={{color: color.black, fontWeight: '600'}}>
                    EMAIL: {orderDetails?.email}
                  </Text>
                </>
              ) : null}
              <Text style={{color: color.black, fontWeight: '600'}}>
                PHONE: {orderDetails?.phone}
              </Text>
              {orderDetails.delivery_type == 'Delivery' ? (
                <>
                  <Text style={{color: color.black, fontWeight: '600'}}>
                    ADDRESS: {orderDetails?.address}
                  </Text>
                </>
              ) : null}
            </View>
          </View>

          <View>
            <Modal
              visible={isModalVisible}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setModalVisible(false)}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  {/* Close Button */}
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}>
                    <Text style={styles.closeText}>×</Text>
                  </TouchableOpacity>
                  {/* Message */}
                  <Text style={styles.messageText}>
                    {orderData?.message_on_cancel_order ||
                      'Order has been cancelled.'}
                  </Text>
                </View>
              </View>
            </Modal>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Order Details Section */}
            <View style={styles.detailsBox}>
              <View style={styles.detailRow}>
                <Text style={styles.detailTitle}>Order Place:</Text>
                <Text style={styles.detailValue}>{orderDetails?.odate}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailTitle}>Status:</Text>
                <Text style={styles.detailValue}>{orderDetails?.status}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailTitle}>Delivery Type:</Text>
                <Text
                  style={[
                    styles.detailValue,
                    orderDetails?.delivery_delay_radio_type === 'Later' && {
                      color: 'red',
                    },
                  ]}>
                  {orderDetails?.delivery_delay_radio_type}
                  {orderDetails?.delivery_delay_time
                    ? ` (${orderDetails?.delivery_delay_time})`
                    : ''}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailTitle}>Payment Method:</Text>
                <Text
                  style={[
                    styles.detailValue,
                    {
                      color:
                        orderDetails?.cash_type === 'CASH' ? 'red' : 'green',
                    },
                  ]}>
                  {orderDetails?.cash_type}
                </Text>
              </View>
            </View>
            <Text style={styles.itemsHeader}>Order Items</Text>
        
             
               
      
            <View style={styles.tableHeader}>
              <Text style={styles.tableColumn}>QTY</Text>
              <Text style={styles.tableColumn}>Item</Text>
              <Text style={styles.tableColumn}>Price</Text>
              <Text style={styles.tableColumn}>Total</Text>
            </View>
            {parsedItems.length > 0 ? (
              parsedItems.map((item: any) => (
                <View key={item.rowid} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{item.qty}</Text>
          

            <View style={{width:100}}>
            <Text style={styles.tableCell}>
                    {item.pname.replace(/~+/g, ' ')}
             
                  </Text>
                  <Text style={{color:color.black,fontWeight:"800"}}>Note: {item.special_instructions}</Text>
            </View>
                  <Text style={styles.tableCell}>${item.price.toFixed(2)}</Text>
                  <Text style={styles.tableCell}>
                    ${(item.qty * item.price).toFixed(2)}
                  </Text>
                </View>
              ))
            ) : (
              <Text>No Items Found</Text>
            )}

            {/* Special Instructions */}
            <View style={styles.containerss}>
              <View style={styles.specialInstructionsBox}>
                <Text style={styles.specialInstructionsHeader}>
                  NOTE/Special Instructions:
                </Text>
                <Text style={{color: color.black, fontSize: fontSizes.small}}>
                  {orderDetails?.order_spec_ins || 'No Instructions'}
                </Text>
                
                <Text
                  style={[styles.specialInstructionsText, styles.utensilsText]}>
                  {orderDetails?.utensils || 'Does Not Need Utensils'}
                </Text>
              </View>

              <View style={styles.summaryBox}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal:</Text>
                  <Text style={styles.summaryValue}>
                    ${parseFloat(orderDetails?.subTotal || '0').toFixed(2)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Discount:</Text>
                  <Text style={styles.summaryValue}>
                    -${parseFloat(orderDetails?.discount || '0').toFixed(2)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Delivery Charge:</Text>
                  <Text style={styles.summaryValue}>
                    $
                    {parseFloat(orderDetails?.delivery_charge || '0').toFixed(
                      2,
                    )}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tax:</Text>
                  <Text style={styles.summaryValue}>
                    ${parseFloat(orderDetails?.tax || '0').toFixed(2)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tip:</Text>
                  <Text style={styles.summaryValue}>
                    ${parseFloat(orderDetails?.tip || '0').toFixed(2)}
                  </Text>
                </View>
                <View style={[styles.summaryRow, styles.grandTotalRow]}>
                  <Text style={[styles.summaryLabel, styles.grandTotalLabel]}>
                    GRAND TOTAL:
                  </Text>
                  <Text style={styles.summaryTotalValue}>
                    ${parseFloat(orderDetails?.amount || '0').toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.buttonContainer}>
              {orderDetails?.status !== 'Completed' &&
              orderDetails?.status !== 'Cancelled' ? (
                <>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => handleOrderAction('Accept')}>
                    <Text style={styles.buttonText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={confirmCancelAction}>
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                </>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paddingContainer: {
    paddingHorizontal: spacingSizes.medium,
    paddingBottom: spacingSizes.large,
  },
  header: {
    paddingVertical: spacingSizes.medium,
    // backgroundColor: color.black,
    borderRadius: spacingSizes.medium,
  },
  headerText: {
    fontSize: fontSizes.large,
    fontWeight: 'bold',
    color: 'blue',
    padding: spacingSizes.small,
  },
  status: {
    fontSize: fontSizes.medium,
    color: color.black,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: spacingSizes.small,
  },
  acceptButton: {
    backgroundColor: '#28a745',

    padding: spacingSizes.small,
    borderRadius: spacingSizes.small,
    flex: 1,
    marginRight: spacingSizes.small,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ff4d4f',

    padding: spacingSizes.small,
    borderRadius: spacingSizes.small,
    flex: 1,
    alignItems: 'center',
  },
  buttonText: {
    color: color.white,
    fontWeight: 'bold',
  },
  detailsBox: {
    backgroundColor: color.white,
    padding: spacingSizes.medium,
    borderRadius: spacingSizes.small,
    marginVertical: spacingSizes.small,
    elevation: 1,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacingSizes.small,
  },
  detailTitle: {
    fontWeight: 'bold',
    color: color.black,
  },
  detailValue: {
    color: color.black,
    fontWeight: 'bold',
  },
  itemsHeader: {
    fontSize: fontSizes.medium,
    fontWeight: 'bold',
    marginVertical: spacingSizes.small,
    marginHorizontal: spacingSizes.medium,
  },
  itemsHeaders: {
    fontSize: fontSizes.medium,
    fontWeight: 'bold',
    marginVertical: spacingSizes.medium,
    color: color.black,
    // marginHorizontal:spacingSizes.medium
  },
  itemRow: {
    backgroundColor: color.white,
    padding: spacingSizes.medium,
    borderRadius: spacingSizes.small,
    marginVertical: spacingSizes.small,
    shadowColor: color.black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
  },
  itemDetails: {
    marginBottom: spacingSizes.small,
  },
  itemName: {
    fontSize: fontSizes.medium,
    fontWeight: 'bold',
    color: color.black,
  },
  itemQuantity: {
    color: color.grey,
  },
  itemPrice: {
    color: color.black,
    fontWeight: '600',
  },
  optionsContainer: {
    marginTop: spacingSizes.small,
  },
  optionText: {
    fontSize: fontSizes.small,
    color: color.black,

    // marginVertical: spacingSizes.medium,
  },

  summaryHeader: {
    fontWeight: 'bold',
    fontSize: fontSizes.large,
    marginBottom: spacingSizes.small,
    marginVertical: spacingSizes.small,
  },
  specialInstructionsLabe: {
    fontWeight: 'bold',
    color: '#28a745',
    width: WIDTH / 3,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#007bff',
    borderRadius: 3,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checked: {
    backgroundColor: '#007bff',
  },
  unchecked: {
    backgroundColor: 'transparent',
  },
  checks: {
    color: color.black,
  },
  instruction: {
    color: color.black,
    fontWeight: '800',
    fontSize: spacingSizes.large,
    marginBottom: spacingSizes.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 10,
  },
  closeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    position: 'absolute',
    marginTop: -20,
    marginLeft: 8,
    backgroundColor: 'red',

    textAlign: 'center',
    borderRadius: spacingSizes.larger,
    height: 30,
    width: 30,
  },
  messageText: {
    fontSize: 16,
    color: 'black',
    fontWeight: '800',
    textAlign: 'center',
    marginTop: spacingSizes.mediumLarge,
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f7f7f7',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    padding: 10,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  tableColumn: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    textAlign: 'center',
  },
  tableCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  labels: {
    fontSize: 16,
    color: 'red',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  label: {
    fontWeight: 'bold',
    fontSize: fontSizes.large,
    textTransform: 'uppercase',
  },
  containerss: {
    // flex: 1,
    // padding: 16,
    flexDirection: 'row',
    width: WIDTH / 1.2,
    alignSelf: 'flex-end',
  },
  specialInstructionsBox: {
    marginBottom: 16,
    padding: 16,
    // width: WIDTH / 2.3,
    borderRadius: 8,
    width: 150,
  },
  specialInstructionsHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  specialInstructionsText: {
    fontSize: 14,
    color: '#555',
    width: 100,
  },
  utensilsText: {
    marginTop: 8,
    color: 'green',
  },
  summaryBox: {
    padding: 16,
    width: WIDTH / 2.2,
    borderRadius: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#333',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 8,
    marginTop: 8,
  },
  grandTotalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
