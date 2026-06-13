/*
 * @Description: 公共页脚版权
 * @Version: 2.0
 * @Date: 2022-09-08 11:09:03
 * @LastEditTime: 2024-11-18 13:42:48
 */
import { DefaultFooter } from '@ant-design/pro-components';
import { Icon } from '@umijs/max';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <DefaultFooter
      style={{ background: 'none' }}
      copyright={`${currentYear}`}
      links={[
        {
          key: 'Vue3 Admin',
          title: 'Vue3 Admin',
          href: 'https://github.com/xiaoxia/vue3-admin/',
          blankTarget: true,
        },
        {
          key: 'Vue2 Admin',
          title: 'Vue2 Admin',
          href: 'https://github.com/xiaoxia/vue2-admin/',
          blankTarget: true,
        },
      ]}
    />
  );
};

export default Footer;
