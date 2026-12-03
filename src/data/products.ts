export type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  description?: string;
};

export const products: Product[] = [
  { id: 1, name: "Áo thun basic", price: 150000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-OBSNI5JFhFLqMN1MRad-UteY0D7i0cTbMiO4gSbVBQ&s=10", category: "Thời trang", stock: 12, description: "Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt." },
  { id: 2, name: "Quần jean slim", price: 420000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3Rv4ks0XdOBh7zhDr6j5CU4uu9ssZVBTJJu84Rk5dGw&s", category: "Thời trang", stock: 5, description: "Quần jean co giãn nhẹ, ống đứng ôm vừa." },
  { id: 3, name: "Tai nghe Bluetooth", price: 690000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSdMhMAT6Dbo9fAw8ycCCxdQ34j68p_IKpBiTEz20NIA&s=10", category: "Điện tử", stock: 0, description: "Tai nghe không dây, pin 20 giờ, kết nối Bluetooth 5.3." },
  { id: 4, name: "Bình giữ nhiệt 500ml", price: 185000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk3wB79UXR5ETJXd_Q3Z-n4tpQQOkgu8Ef5-OMMax_Ww&s=10", category: "Gia dụng", stock: 20, description: "Bình inox 2 lớp, giữ nóng 12 giờ, giữ lạnh 24 giờ." },
  { id: 5, name: "Balo laptop 15 inch", price: 550000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqXIbLHP29Ab0TQKXEK81NCKeRA8ukp3O2OuPw_NTOGw&s=10", category: "Phụ kiện", stock: 8, description: "Balo chống sốc cho laptop đến 15,6 inch, nhiều ngăn." },
  { id: 6, name: "Chuột không dây", price: 245000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtgru12G1KMmgSJv99W_EqXw_LSbZANeHmkzpGksQmVg&s=10", category: "Điện tử", stock: 15, description: "Chuột không dây 2.4 GHz, pin AA dùng khoảng 12 tháng." },
];